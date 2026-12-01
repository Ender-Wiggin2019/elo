import {expect} from 'chai';
import {CardName} from '../../../src/common/cards/CardName';
import {CardResource} from '../../../src/common/CardResource';
import {CardType} from '../../../src/common/cards/CardType';
import {Tag} from '../../../src/common/cards/Tag';
import {InterplanetaryThinkTank} from '../../../src/server/cards/commission/InterplanetaryThinkTank';
import {PROffice} from '../../../src/server/cards/turmoil/PROffice';
import {OrOptions} from '../../../src/server/inputs/OrOptions';
import {SelectCard} from '../../../src/server/inputs/SelectCard';
import {PartyName} from '../../../src/common/turmoil/PartyName';
import {assertAddDelegateAction} from '../../turmoil/turmoilAssertions';
import {cast, fakeCard, formatMessage, runAllActions, testGame} from '../../TestingUtils';

describe('InterplanetaryThinkTank', () => {
  it('has the expected corporation properties', () => {
    const card = new InterplanetaryThinkTank();

    expect(card.type).to.eq(CardType.CORPORATION);
    expect(card.name).to.eq(CardName.INTERPLANETARY_THINK_TANK);
    expect(card.tags).to.deep.eq([Tag.JOVIAN, Tag.MARS]);
    expect(card.startingMegaCredits).to.eq(42);
    expect(card.resourceType).to.eq(CardResource.ACTIVIST);
    expect(card.metadata.cardNumber).to.eq('XB102');
  });

  it('offers one choice per matching tag, including both of its own tags', () => {
    const [game, player] = testGame(1, {turmoilExtension: true});
    const card = new InterplanetaryThinkTank();

    player.playCorporationCard(card);
    runAllActions(game);

    expect(card.resourceCount).to.eq(2);
  });

  it('counts every matching tag on a multi-tag card', () => {
    const [game, player] = testGame(1, {turmoilExtension: true});
    const card = new InterplanetaryThinkTank();
    const played = fakeCard({tags: [Tag.VENUS, Tag.EARTH, Tag.JOVIAN]});
    player.playedCards.push(card);

    card.onCardPlayed(player, played);
    runAllActions(game);

    expect(card.resourceCount).to.eq(3);
  });

  it('can spend 3 activists to place a delegate and add resources to another card', () => {
    const [game, player] = testGame(1, {turmoilExtension: true});
    const card = new InterplanetaryThinkTank();
    const microbeCard = fakeCard({name: 'Microbe host' as CardName, resourceType: CardResource.MICROBE});
    const floaterCard = fakeCard({name: 'Floater host' as CardName, resourceType: CardResource.FLOATER});
    player.playedCards.push(card, microbeCard, floaterCard);
    card.resourceCount = 3;

    card.onCardPlayed(player, fakeCard({tags: [Tag.EARTH]}));
    runAllActions(game);

    const options = cast(player.popWaitingFor(), OrOptions);
    expect(options.options).to.have.length(2);
    const targetSelection = cast(options.options[1].cb(undefined), SelectCard);
    expect(targetSelection.cards).to.have.members([microbeCard, floaterCard]);
    targetSelection.cb([floaterCard]);

    expect(card.resourceCount).to.eq(0);
    expect(floaterCard.resourceCount).to.eq(2);
    expect(microbeCard.resourceCount).to.eq(0);

    runAllActions(game);
    assertAddDelegateAction(player, player.popWaitingFor());
    expect(game.turmoil?.getPartyByName(PartyName.MARS).delegates.get(player)).to.eq(1);
  });

  it('can spend 4 activists for standard resources and a Turmoil card', () => {
    const [game, player] = testGame(1, {turmoilExtension: true});
    const card = new InterplanetaryThinkTank();
    player.playedCards.push(card);
    card.resourceCount = 4;
    game.projectDeck.drawPile = [new PROffice()];
    game.resettable = true;
    game.gameLog.length = 0;

    card.onCardPlayed(player, fakeCard({tags: [Tag.MARS]}));
    runAllActions(game);

    const options = cast(player.popWaitingFor(), OrOptions);
    expect(options.options).to.have.length(2);
    options.options[1].cb(undefined);

    expect(card.resourceCount).to.eq(0);
    expect(player.steel).to.eq(1);
    expect(player.titanium).to.eq(1);
    expect(player.plants).to.eq(1);
    expect(player.cardsInHand.map((c) => c.name)).to.include(CardName.PR_OFFICE);
    expect(game.resettable).to.be.false;
    expect(game.cardDrew).to.be.true;
    expect(game.gameLog.map(formatMessage).some((message) => message.includes(CardName.PR_OFFICE))).to.be.false;
    expect(game.gameLog.map(formatMessage).some((message) => message.includes('gained 1 steel') && message.includes(card.name))).to.be.true;
  });
});
