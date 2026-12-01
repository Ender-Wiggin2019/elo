import {expect} from 'chai';
import {CardResource} from '../../../src/common/CardResource';
import {CardType} from '../../../src/common/cards/CardType';
import {CardName} from '../../../src/common/cards/CardName';
import {PartyName} from '../../../src/common/turmoil/PartyName';
import {Tag} from '../../../src/common/cards/Tag';
import {Payment} from '../../../src/common/inputs/Payment';
import {TileType} from '../../../src/common/TileType';
import {OuterRingLichenTree} from '../../../src/server/cards/commission/OuterRingLichenTree';
import {Psychrophiles} from '../../../src/server/cards/prelude/Psychrophiles';
import {Tardigrades} from '../../../src/server/cards/base/Tardigrades';
import {SelectCard} from '../../../src/server/inputs/SelectCard';
import {SelectSpace} from '../../../src/server/inputs/SelectSpace';
import {OrOptions} from '../../../src/server/inputs/OrOptions';
import {IProjectCard} from '../../../src/server/cards/IProjectCard';
import {IGame} from '../../../src/server/IGame';
import {TestPlayer} from '../../TestPlayer';
import {testGame} from '../../TestGame';
import {EmptyBoard} from '../../testing/EmptyBoard';
import {cast, fakeCard, runAllActions, setRulingParty} from '../../TestingUtils';

describe('OuterRingLichenTree', () => {
  let game: IGame;
  let player: TestPlayer;
  let card: OuterRingLichenTree;

  beforeEach(() => {
    [game, player] = testGame(1, {skipInitialShuffling: true});
    game.board = EmptyBoard.newInstance();
    card = new OuterRingLichenTree();
  });

  it('has the commission metadata, tags, and cost', () => {
    expect(card.name).eq(CardName.OUTER_RING_LICHEN_TREE);
    expect(card.type).eq(CardType.ACTIVE);
    expect(card.tags).deep.eq([Tag.MICROBE, Tag.PLANT]);
    expect(card.cost).eq(14);
    expect(card.metadata.cardNumber).eq('XB100');
  });

  it('places greenery on an available outer-edge space after paying two microbes', () => {
    const microbes = new Tardigrades();
    microbes.resourceCount = 2;
    player.playedCards.push(card, microbes);

    const action = cast(card.play(player), SelectSpace);
    expect(player.getResourceCount(CardResource.MICROBE)).eq(0);
    expect(action.spaces.every((space) => game.board.getEdges().includes(space))).is.true;

    const space = action.spaces[0];
    action.cb(space);
    runAllActions(game);

    expect(space.tile?.tileType).eq(TileType.GREENERY);
  });

  it('requires an unprotected card with at least two microbes', () => {
    const protectedCard = fakeCard({
      resourceType: CardResource.MICROBE,
      resourceCount: 2,
      protectedResources: true,
    });
    player.megaCredits = card.cost;
    player.playedCards.push(protectedCard);

    expect(card.canPlay(player)).is.false;
  });

  it('reserves two Psychrophiles microbes for its placement effect while checking affordability', () => {
    const psychrophiles = new Psychrophiles();
    player.playedCards.push(psychrophiles);

    psychrophiles.resourceCount = 7;
    expect(player.canPlay(card)).is.false;

    psychrophiles.resourceCount = 9;
    expect(player.canPlay(card)).is.true;
    expect(card.additionalProjectCosts?.reservedMicrobes).eq(2);
  });

  it('reserves the Reds oxygen-payment cost while checking its card payment', () => {
    const [redsGame, redsPlayer] = testGame(1, {turmoilExtension: true, skipInitialShuffling: true});
    redsGame.board = EmptyBoard.newInstance();
    setRulingParty(redsGame, PartyName.REDS, 'rp01');
    const redsCard = new OuterRingLichenTree();
    const psychrophiles = new Psychrophiles();
    psychrophiles.resourceCount = 2;
    redsPlayer.playedCards.push(psychrophiles);

    redsPlayer.megaCredits = 16;
    expect(redsPlayer.canPlay(redsCard)).is.false;
    redsPlayer.megaCredits = 17;
    expect(redsPlayer.canPlay(redsCard)).is.true;
    expect(redsCard.additionalProjectCosts?.redsCost).eq(3);
    expect(redsCard.additionalProjectCosts?.reservedMicrobes).eq(2);

    redsPlayer.megaCredits = 14;
    expect(() => redsPlayer.checkPaymentAndPlayCard(redsCard, Payment.of({megacredits: 14})))
      .to.throw('Reds policy cost');
    expect(redsPlayer.megaCredits).eq(14);
  });

  it('rejects a payment that consumes the only microbes needed by the effect', () => {
    const psychrophiles = new Psychrophiles();
    psychrophiles.resourceCount = 9;
    player.playedCards.push(psychrophiles);

    expect(() => player.checkPaymentAndPlayCard(card, Payment.of({microbes: 9})))
      .to.throw('required microbes');
    expect(psychrophiles.resourceCount).eq(9);
  });

  it('offers the two discard action choices and grants the matching plants', () => {
    player.playedCards.push(card);
    const hand = [
      fakeCard({name: 'Outer test 1' as CardName}),
      fakeCard({name: 'Outer test 2' as CardName}),
      fakeCard({name: 'Outer test 3' as CardName}),
      fakeCard({name: 'Outer test 4' as CardName}),
    ] as Array<IProjectCard>;
    player.cardsInHand = hand;

    const options = cast(card.action(player), OrOptions);
    expect(options.options).has.length(2);
    const select = cast(options.options[1].cb(), SelectCard);
    select.process({type: 'card', cards: hand.slice(0, 4).map((c) => c.name)});

    expect(player.cardsInHand).is.empty;
    expect(player.plants).eq(4);
  });

  it('does not act with fewer than two cards in hand', () => {
    player.playedCards.push(card);
    player.cardsInHand = [fakeCard()];

    expect(card.canAct(player)).is.false;
    expect(card.action(player)).is.undefined;
  });
});
