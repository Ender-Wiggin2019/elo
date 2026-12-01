import {CardResource} from '../../../common/CardResource';
import {CardName} from '../../../common/cards/CardName';
import {CardType} from '../../../common/cards/CardType';
import {Size} from '../../../common/cards/render/Size';
import {Payment} from '../../../common/inputs/Payment';
import {Resource} from '../../../common/Resource';
import {Tag} from '../../../common/cards/Tag';
import {IPlayer} from '../../IPlayer';
import {PlayerInput} from '../../PlayerInput';
import {OrOptions} from '../../inputs/OrOptions';
import {SelectOption} from '../../inputs/SelectOption';
import {SelectPayment} from '../../inputs/SelectPayment';
import {Card} from '../Card';
import {IActionCard, ICard} from '../ICard';
import {IProjectCard} from '../IProjectCard';
import {CardRenderer} from '../render/CardRenderer';
import {digit} from '../Options';

const ASTEROID_PAYMENT = 4;

export class MeteorEnergyRefining extends Card implements IProjectCard, IActionCard {
  constructor() {
    super({
      name: CardName.METEOR_ENERGY_REFINING,
      type: CardType.ACTIVE,
      tags: [Tag.SPACE],
      cost: 12,
      resourceType: CardResource.ASTEROID,

      metadata: {
        cardNumber: 'XB104',
        renderData: CardRenderer.builder((b) => {
          b.effect('打出陨石载体牌（包括此卡）时，可支付4 M€，在其上增加2个陨石。', (eb) => {
            eb.resource(CardResource.ASTEROID, {size: Size.SMALL}).startEffect
              .megacredits(-ASTEROID_PAYMENT, {size: Size.SMALL})
              .arrow(Size.SMALL)
              .resource(CardResource.ASTEROID, {amount: 2, digit, size: Size.SMALL});
          }).br;
          b.action('在本牌加1个陨石，或移除1个陨石换取3钢铁、2植物或3电力。', (ab) => {
            ab.empty().startAction.resource(CardResource.ASTEROID).or(Size.SMALL).text('兑换', Size.SMALL);
          }).br;
          b.steel(3, {digit, size: Size.SMALL}).slash(Size.SMALL)
            .plants(2, {digit, size: Size.SMALL}).slash(Size.SMALL).energy(3, {digit, size: Size.SMALL});
        }),
      },
    });
  }

  public canAct(): boolean {
    return true;
  }

  public action(player: IPlayer): PlayerInput | undefined {
    const options = new OrOptions(
      new SelectOption('在此卡上增加1个陨石资源', '增加陨石').andThen(() => {
        player.addResourceTo(this, {qty: 1, log: true, from: {card: this}});
        return undefined;
      }),
    );

    if (this.resourceCount > 0) {
      options.options.push(
        this.resourceConversionOption(player, Resource.STEEL, 3, '移除1个陨石资源，获得3钢铁'),
        this.resourceConversionOption(player, Resource.PLANTS, 2, '移除1个陨石资源，获得2植物'),
        this.resourceConversionOption(player, Resource.ENERGY, 3, '移除1个陨石资源，获得3电力'),
      );
    }

    return options.reduce();
  }

  private resourceConversionOption(player: IPlayer, resource: Resource, amount: number, title: string): SelectOption {
    return new SelectOption(title, '兑换').andThen(() => {
      player.removeResourceFrom(this, 1, {log: true});
      player.stock.add(resource, amount, {log: true, from: {card: this}});
      return undefined;
    });
  }

  public onCardPlayed(player: IPlayer, card: ICard): PlayerInput | undefined {
    if (card.resourceType !== CardResource.ASTEROID || !player.canAfford(ASTEROID_PAYMENT)) {
      return undefined;
    }
    return new OrOptions(
      new SelectOption('支付4 M€，在该卡上增加2个陨石资源', '增加陨石').andThen(() => {
        if (!player.canAfford(ASTEROID_PAYMENT)) {
          return undefined;
        }
        const options = {
          heat: player.canUseHeatAsMegaCredits && player.availableHeat() > 0,
          lunaTradeFederationTitanium: player.canUseTitaniumAsMegacredits && player.titanium > 0,
        };
        if (!options.heat && !options.lunaTradeFederationTitanium) {
          return this.resolveAsteroidPayment(player, card, Payment.of({megacredits: ASTEROID_PAYMENT}));
        }
        return new SelectPayment('选择支付4 M€的方式', ASTEROID_PAYMENT, options)
          .andThen((payment) => this.resolveAsteroidPayment(player, card, payment));
      }),
      new SelectOption('跳过', '跳过'),
    );
  }

  private resolveAsteroidPayment(player: IPlayer, card: ICard, payment: Payment): PlayerInput | undefined {
    const nonHeatPayment = Payment.of({...payment, heat: 0});
    player.pay(nonHeatPayment);

    const heatBefore = player.heat;
    const finish = () => {
      for (const resource of [Resource.MEGACREDITS, Resource.TITANIUM] as const) {
        const amount = nonHeatPayment[resource];
        if (amount > 0) {
          const resourceName = resource === Resource.MEGACREDITS ? 'M€' : resource;
          player.game.log('${0} lost ${1} ${2} because of ${3}', (b) =>
            b.player(player).number(amount).string(resourceName).from({card: this.name}));
        }
      }
      const heatSpent = heatBefore - player.heat;
      if (heatSpent > 0) {
        player.game.log('${0} lost ${1} heat because of ${2}', (b) =>
          b.player(player).number(heatSpent).from({card: this.name}));
      }
      player.addResourceTo(card, {qty: 2, log: true, from: {card: this}});
      return undefined;
    };

    return payment.heat === 0 ? finish() : player.spendHeat(payment.heat, finish);
  }
}
