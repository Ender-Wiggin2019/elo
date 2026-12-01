import {expect} from 'chai';
import {CardName} from '../../../src/common/cards/CardName';
import {CardResource} from '../../../src/common/CardResource';
import {CardType} from '../../../src/common/cards/CardType';
import {GlobalParameter} from '../../../src/common/GlobalParameter';
import {Tag} from '../../../src/common/cards/Tag';
import {ThermalCloudCondensation} from '../../../src/server/cards/commission/ThermalCloudCondensation';
import {formatMessage, testGame} from '../../TestingUtils';

describe('ThermalCloudCondensation', () => {
  it('has Venus and Space tags and scores one VP per 3 clouds', () => {
    const [, player] = testGame(1, {venusNextExtension: true});
    const card = new ThermalCloudCondensation();

    expect(card.type).to.eq(CardType.ACTIVE);
    expect(card.name).to.eq(CardName.THERMAL_CLOUD_CONDENSATION);
    expect(card.cost).to.eq(11);
    expect(card.tags).to.deep.eq([Tag.VENUS, Tag.SPACE]);
    expect(card.resourceType).to.eq(CardResource.FLOATER);
    expect(card.victoryPoints).to.deep.eq({resourcesHere: {}, per: 3});
    expect(card.metadata.cardNumber).to.eq('XB103');

    card.resourceCount = 3;
    expect(card.getVictoryPoints(player)).to.eq(1);
  });

  it('adds one cloud for each actual Venus step', () => {
    const [game, player] = testGame(1, {venusNextExtension: true});
    const card = new ThermalCloudCondensation();
    player.playedCards.push(card);
    game.gameLog.length = 0;

    card.onGlobalParameterIncrease(player, GlobalParameter.VENUS, 2);

    expect(card.resourceCount).to.eq(2);
    expect(game.gameLog.map(formatMessage).filter((message) => message.includes('added 2 Floater') && message.includes(card.name))).to.have.length(1);
  });

  it('spends 6 heat to raise Venus and logs the payment', () => {
    const [game, player] = testGame(1, {venusNextExtension: true});
    const card = new ThermalCloudCondensation();
    player.playedCards.push(card);
    player.heat = 6;
    game.gameLog.length = 0;

    expect(card.canAct(player)).to.be.true;
    expect(card.action(player)).to.be.undefined;

    expect(player.heat).to.eq(0);
    expect(game.getVenusScaleLevel()).to.eq(2);
    expect(card.resourceCount).to.eq(1);
    expect(game.gameLog.map(formatMessage).filter((message) => message.includes('lost 6 heat') && message.includes(card.name))).to.have.length(1);
  });

  it('cannot act without the required heat', () => {
    const [, player] = testGame(1, {venusNextExtension: true});
    const card = new ThermalCloudCondensation();
    player.playedCards.push(card);
    player.heat = 5;

    expect(card.canAct(player)).to.be.false;
    expect(card.action(player)).to.be.undefined;
  });
});
