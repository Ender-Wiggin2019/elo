import {expect} from 'chai';
import {CardResource} from '../../../src/common/CardResource';
import {CardName} from '../../../src/common/cards/CardName';
import {CardType} from '../../../src/common/cards/CardType';
import {Payment} from '../../../src/common/inputs/Payment';
import {Tag} from '../../../src/common/cards/Tag';
import {MeteorEnergyRefining} from '../../../src/server/cards/commission/MeteorEnergyRefining';
import {PlanetaryMeteorHarvesters} from '../../../src/server/cards/commission/PlanetaryMeteorHarvesters';
import {OrOptions} from '../../../src/server/inputs/OrOptions';
import {SelectOption} from '../../../src/server/inputs/SelectOption';
import {SelectPayment} from '../../../src/server/inputs/SelectPayment';
import {cast, churn, formatMessage, runAllActions, testGame} from '../../TestingUtils';
import {TestPlayer} from '../../TestPlayer';

describe('MeteorEnergyRefining', () => {
  let card: MeteorEnergyRefining;
  let player: TestPlayer;

  beforeEach(() => {
    [, player] = testGame(1, {skipInitialShuffling: true});
    card = new MeteorEnergyRefining();
    player.megaCredits = 100;
  });

  it('has the expected active asteroid card properties', () => {
    expect(card.type).to.eq(CardType.ACTIVE);
    expect(card.name).to.eq(CardName.METEOR_ENERGY_REFINING);
    expect(card.cost).to.eq(12);
    expect(card.tags).to.deep.eq([Tag.SPACE]);
    expect(card.resourceType).to.eq(CardResource.ASTEROID);
    expect(card.metadata.cardNumber).to.eq('XB104');
  });

  it('offers an optional payment when an asteroid host is played, including itself', () => {
    player.playedCards.push(card);
    const target = new PlanetaryMeteorHarvesters();
    player.megaCredits = 4;
    const input = cast(churn(() => card.onCardPlayed(player, target), player), OrOptions);

    expect(input.options).to.have.length(2);
    expect(cast(input.options[0], SelectOption).title).to.eq('支付4 M€，在该卡上增加2个陨石资源');
    cast(input.options[0], SelectOption).cb(undefined);
    runAllActions(player.game);

    expect(player.megaCredits).to.eq(0);
    expect(target.resourceCount).to.eq(2);
    expect(player.game.gameLog.map(formatMessage).filter((message) =>
      message.includes(`added 2 Asteroid(s) to ${target.name}`))).to.have.length(1);
  });

  it('triggers through the normal project-play path when playing itself', () => {
    player.megaCredits = 16;
    player.cardsInHand = [card];
    player.playCard(card, Payment.of({megacredits: card.cost}));
    runAllActions(player.game);

    const input = cast(player.popWaitingFor(), OrOptions);
    cast(input.options[0], SelectOption).cb(undefined);

    expect(card.resourceCount).to.eq(2);
    expect(player.megaCredits).to.eq(0);
  });

  it('does not trigger when the played card cannot hold asteroids or the payment is unaffordable', () => {
    player.playedCards.push(card);
    player.megaCredits = 3;
    expect(card.onCardPlayed(player, new MeteorEnergyRefining())).to.be.undefined;

    player.megaCredits = 4;
    expect(card.onCardPlayed(player, {resourceType: CardResource.MICROBE} as any)).to.be.undefined;
  });

  it('rechecks affordability after the optional trigger is queued', () => {
    player.playedCards.push(card);
    player.megaCredits = 4;
    const target = new PlanetaryMeteorHarvesters();
    const input = cast(churn(() => card.onCardPlayed(player, target), player), OrOptions);

    player.megaCredits = 0;
    cast(input.options[0], SelectOption).cb(undefined);
    runAllActions(player.game);

    expect(player.megaCredits).to.eq(0);
    expect(target.resourceCount).to.eq(0);
  });

  it('supports Helion heat payment after choosing the asteroid effect', () => {
    player.playedCards.push(card);
    player.megaCredits = 0;
    player.canUseHeatAsMegaCredits = true;
    player.heat = 4;
    const target = new PlanetaryMeteorHarvesters();
    const input = cast(churn(() => card.onCardPlayed(player, target), player), OrOptions);

    const payment = cast(input.options[0].cb(), SelectPayment);
    payment.cb(Payment.of({heat: 4}));

    expect(player.heat).to.eq(0);
    expect(target.resourceCount).to.eq(2);
    expect(player.game.gameLog.map(formatMessage).filter((message) =>
      message === `blue lost 4 heat because of ${card.name}`)).to.have.length(1);
  });

  it('adds asteroids or converts one to the three listed standard resources', () => {
    player.playedCards.push(card);

    card.action(player);
    expect(card.resourceCount).to.eq(1);

    const choices = cast(card.action(player), OrOptions);
    expect(choices.options).to.have.length(4);

    cast(choices.options[1], SelectOption).cb(undefined);
    expect(card.resourceCount).to.eq(0);
    expect(player.steel).to.eq(3);

    card.resourceCount = 1;
    cast(cast(card.action(player), OrOptions).options[2], SelectOption).cb(undefined);
    expect(card.resourceCount).to.eq(0);
    expect(player.plants).to.eq(2);

    card.resourceCount = 1;
    cast(cast(card.action(player), OrOptions).options[3], SelectOption).cb(undefined);
    expect(card.resourceCount).to.eq(0);
    expect(player.energy).to.eq(3);
  });
});
