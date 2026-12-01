import {expect} from 'chai';
import {CardName} from '../../../src/common/cards/CardName';
import {CardType} from '../../../src/common/cards/CardType';
import {Tag} from '../../../src/common/cards/Tag';
import {Mine} from '../../../src/server/cards/base/Mine';
import {Research} from '../../../src/server/cards/base/Research';
import {SolarPower} from '../../../src/server/cards/base/SolarPower';
import {PowerInfrastructure} from '../../../src/server/cards/base/PowerInfrastructure';
import {PlasmaFurnace} from '../../../src/server/cards/commission/PlasmaFurnace';
import {OrOptions} from '../../../src/server/inputs/OrOptions';
import {SelectCard} from '../../../src/server/inputs/SelectCard';
import {cast, formatMessage, testGame} from '../../TestingUtils';
import {TestPlayer} from '../../TestPlayer';

describe('PlasmaFurnace', () => {
  let card: PlasmaFurnace;
  let player: TestPlayer;

  beforeEach(() => {
    [, player] = testGame(1, {skipInitialShuffling: true});
    card = new PlasmaFurnace();
    player.megaCredits = 100;
    player.playedCards.push(card);
  });

  it('has the expected active power and building tags', () => {
    expect(card.type).to.eq(CardType.ACTIVE);
    expect(card.name).to.eq(CardName.PLASMA_FURNACE);
    expect(card.cost).to.eq(12);
    expect(card.tags).to.deep.eq([Tag.POWER, Tag.BUILDING]);
    expect(card.victoryPoints).to.deep.eq({tag: Tag.POWER, per: 2});
    expect(card.metadata.cardNumber).to.eq('XB105');
  });

  it('scores one VP per two power tags, including itself', () => {
    expect(card.getVictoryPoints(player)).to.eq(0);

    player.playedCards.push(new PowerInfrastructure());
    expect(card.getVictoryPoints(player)).to.eq(1);

    player.playedCards.push(new SolarPower());
    expect(card.getVictoryPoints(player)).to.eq(1);
  });

  it('discards selected building-tag cards for the matching number of steel', () => {
    const building = new Mine();
    const otherBuilding = new SolarPower();
    const nonBuilding = new Research();
    player.cardsInHand = [building, otherBuilding, nonBuilding];

    expect(card.canAct(player)).to.be.true;
    const choices = cast(card.action(player), OrOptions);
    const select = cast(choices.options[0], SelectCard);
    expect(select.cards).to.deep.eq([building, otherBuilding]);
    select.cb([building, otherBuilding]);

    expect(player.cardsInHand).to.deep.eq([nonBuilding]);
    expect(player.steel).to.eq(2);
    expect(player.game.gameLog.map(formatMessage).filter((message) =>
      message.includes('gained 2 steel') && message.includes(card.name))).to.have.length(1);
  });

  it('can discard building-tag cards for energy', () => {
    const building = new Mine();
    player.cardsInHand = [building];

    const choices = cast(card.action(player), OrOptions);
    const energy = cast(choices.options[1], SelectCard);
    energy.cb([building]);
    expect(player.energy).to.eq(1);
  });

  it('cannot act without a building-tag card in hand', () => {
    player.cardsInHand = [new Research()];
    expect(card.canAct(player)).to.be.false;
    expect(card.action(player)).to.be.undefined;
  });
});
