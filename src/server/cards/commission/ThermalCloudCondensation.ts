import {CardName} from '../../../common/cards/CardName';
import {CardResource} from '../../../common/CardResource';
import {CardType} from '../../../common/cards/CardType';
import {GlobalParameter} from '../../../common/GlobalParameter';
import {Tag} from '../../../common/cards/Tag';
import {Units} from '../../../common/Units';
import {MAX_VENUS_SCALE} from '../../../common/constants';
import {IPlayer} from '../../IPlayer';
import {PlayerInput} from '../../PlayerInput';
import {Card} from '../Card';
import {IActionCard} from '../ICard';
import {IProjectCard} from '../IProjectCard';
import {CardRenderer} from '../render/CardRenderer';

const CARD_COST = 11;
const HEAT_COST = 6;

export class ThermalCloudCondensation extends Card implements IProjectCard, IActionCard {
  constructor() {
    super({
      name: CardName.THERMAL_CLOUD_CONDENSATION,
      type: CardType.ACTIVE,
      tags: [Tag.VENUS, Tag.SPACE],
      cost: CARD_COST,
      resourceType: CardResource.FLOATER,
      victoryPoints: {resourcesHere: {}, per: 3},

      metadata: {
        cardNumber: 'XB103',
        renderData: CardRenderer.builder((b) => {
          b.effect('每当你提升1格金星，在本牌增加1个云。', (eb) => {
            eb.venus(1).startEffect.resource(CardResource.FLOATER);
          }).br;
          b.action(`花费${HEAT_COST}热，提升1格金星。`, (ab) => {
            ab.heat(HEAT_COST).startAction.venus(1);
          }).br;
          b.vpText('此卡每3个云计1 VP。');
        }),
      },
    });
  }

  public onGlobalParameterIncrease(player: IPlayer, parameter: GlobalParameter, steps: number): void {
    if (parameter === GlobalParameter.VENUS && steps > 0) {
      player.addResourceTo(this, {qty: steps, log: true, from: {card: this}});
    }
  }

  public canAct(player: IPlayer): boolean {
    if (player.game.getVenusScaleLevel() >= MAX_VENUS_SCALE) {
      return false;
    }

    return player.canAfford({
      cost: 0,
      reserveUnits: Units.of({heat: HEAT_COST}),
      tr: {venus: 1},
    });
  }

  public action(player: IPlayer): PlayerInput | undefined {
    if (!this.canAct(player)) {
      return undefined;
    }

    const heatBefore = player.heat;
    return player.spendHeat(HEAT_COST, () => {
      const heatSpent = heatBefore - player.heat;
      if (heatSpent > 0) {
        player.game.log('${0} lost ${1} heat because of ${2}', (b) =>
          b.player(player).number(heatSpent).from({card: this.name}));
      }

      player.game.increaseVenusScaleLevel(player, 1);
      return undefined;
    });
  }
}
