import {CardName} from '../../../common/cards/CardName';
import {CardResource} from '../../../common/CardResource';
import {Resource} from '../../../common/Resource';
import {Size} from '../../../common/cards/render/Size';
import {Tag} from '../../../common/cards/Tag';
import {IPlayer} from '../../IPlayer';
import {PlayerInput} from '../../PlayerInput';
import {ICard} from '../ICard';
import {takeTurmoilProjectCard} from '../../turmoil/takeTurmoilProjectCard';
import {DrawCards} from '../../deferredActions/DrawCards';
import {keep} from '../../deferredActions/ChooseCards';
import {SendDelegateToArea} from '../../deferredActions/SendDelegateToArea';
import {OrOptions} from '../../inputs/OrOptions';
import {SelectCard} from '../../inputs/SelectCard';
import {SelectOption} from '../../inputs/SelectOption';
import {CorporationCard} from '../corporation/CorporationCard';
import {CardRenderer} from '../render/CardRenderer';

const STARTING_MEGA_CREDITS = 42;
const ACTIVISTS_FOR_DELEGATE = 3;
const ACTIVISTS_FOR_TURMOIL_CARD = 4;
const RESOURCES_TO_ADD = 2;
const PLANETARY_TAGS = [Tag.VENUS, Tag.EARTH, Tag.JOVIAN, Tag.MARS];

export class InterplanetaryThinkTank extends CorporationCard {
  constructor() {
    super({
      name: CardName.INTERPLANETARY_THINK_TANK,
      tags: [Tag.JOVIAN, Tag.MARS],
      startingMegaCredits: STARTING_MEGA_CREDITS,
      resourceType: CardResource.ACTIVIST,

      metadata: {
        cardNumber: 'XB102',
        description: `你起始拥有${STARTING_MEGA_CREDITS} M€。`,
        renderData: CardRenderer.builder((b) => {
          b.megacredits(STARTING_MEGA_CREDITS);
          b.corpBox('effect', (ce) => {
            ce.effect('你每打出1个金星、地球、木星或火星标（含本牌），选一项：加1活动家；移除3活动家，派1代表并在另一张牌加2微生物或漂浮物；移除4活动家，获得各1钢铁、钛和植物并抽1张动荡牌。', (eb) => {
              eb.tag(Tag.VENUS, {size: Size.SMALL}).tag(Tag.EARTH, {size: Size.SMALL})
                .tag(Tag.JOVIAN, {size: Size.SMALL}).tag(Tag.MARS, {size: Size.SMALL})
                .startEffect.resource(CardResource.ACTIVIST).asterix();
            });
          });
        }),
      },
    });
  }

  public onCardPlayed(player: IPlayer, card: ICard): void {
    const count = card.tags.filter((tag) => PLANETARY_TAGS.includes(tag)).length;
    for (let i = 0; i < count; i++) {
      player.defer(() => this.chooseEffect(player));
    }
  }

  private chooseEffect(player: IPlayer): PlayerInput | undefined {
    const options: Array<PlayerInput> = [new SelectOption('在本牌增加1个活动家资源', '增加资源').andThen(() => {
      player.addResourceTo(this, {qty: 1, log: true, from: {card: this}});
      return undefined;
    })];
    const targetCards = this.getMicrobeOrFloaterCards(player);
    const turmoil = player.game.turmoil;

    if (this.resourceCount >= ACTIVISTS_FOR_DELEGATE &&
        targetCards.length > 0 &&
        turmoil !== undefined &&
        turmoil.getAvailableDelegateCount(player) > 0) {
      options.push(new SelectOption('移除3个活动家资源，将1个代表派到任意党派，并在另一张卡上增加2个微生物或漂浮物', '派出代表').andThen(() =>
        this.delegateAndResources(player, targetCards)));
    }

    if (this.resourceCount >= ACTIVISTS_FOR_TURMOIL_CARD) {
      options.push(new SelectOption('移除4个活动家资源，获得1钢铁、1钛、1植物并抽1张动荡牌', '抽动荡牌').andThen(() => {
        player.removeResourceFrom(this, ACTIVISTS_FOR_TURMOIL_CARD, {log: true});
        player.stock.add(Resource.STEEL, 1, {log: true, from: {card: this}});
        player.stock.add(Resource.TITANIUM, 1, {log: true, from: {card: this}});
        player.stock.add(Resource.PLANTS, 1, {log: true, from: {card: this}});
        this.drawTurmoilCard(player);
        return undefined;
      }));
    }

    return new OrOptions(...options).setTitle('选择星际智库效果').reduce();
  }

  private delegateAndResources(player: IPlayer, targetCards: Array<ICard>): PlayerInput | undefined {
    const addResources = (target: ICard): undefined => {
      player.removeResourceFrom(this, ACTIVISTS_FOR_DELEGATE, {log: true});
      player.addResourceTo(target, {qty: RESOURCES_TO_ADD, log: true, from: {card: this}});
      player.game.defer(new SendDelegateToArea(player));
      return undefined;
    };

    if (targetCards.length === 1) {
      addResources(targetCards[0]);
      return undefined;
    }

    return new SelectCard('选择另一张卡增加2个微生物或漂浮物', '增加资源', targetCards)
      .andThen(([target]) => addResources(target));
  }

  private getMicrobeOrFloaterCards(player: IPlayer): Array<ICard> {
    return player.getResourceCards()
      .filter((card) => card !== this && (card.resourceType === CardResource.MICROBE || card.resourceType === CardResource.FLOATER));
  }

  private drawTurmoilCard(player: IPlayer): void {
    player.game.resettable = false;

    const drawnCard = takeTurmoilProjectCard(player.game);
    if (drawnCard === undefined) {
      player.game.log('${0} used ${1} to draw a Turmoil card, but none were found.', (b) => b.player(player).card(this));
      return;
    }

    keep(player, [drawnCard], []);
    DrawCards.notifyDrawn(player, 1);
  }
}
