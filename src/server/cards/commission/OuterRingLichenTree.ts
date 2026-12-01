import {CardResource} from '../../../common/CardResource';
import {CardName} from '../../../common/cards/CardName';
import {CardType} from '../../../common/cards/CardType';
import {Resource} from '../../../common/Resource';
import {Size} from '../../../common/cards/render/Size';
import {Tag} from '../../../common/cards/Tag';
import {CanAffordOptions, IPlayer} from '../../IPlayer';
import {OrOptions} from '../../inputs/OrOptions';
import {SelectCard} from '../../inputs/SelectCard';
import {SelectOption} from '../../inputs/SelectOption';
import {SelectSpace} from '../../inputs/SelectSpace';
import {Card} from '../Card';
import {IProjectCard} from '../IProjectCard';
import {CardRenderer} from '../render/CardRenderer';
import {ICard, IActionCard} from '../ICard';

const MICROBE_COST = 2;
const SMALL_DISCARD = 2;
const LARGE_DISCARD = 4;

export class OuterRingLichenTree extends Card implements IProjectCard, IActionCard {
  constructor() {
    super({
      name: CardName.OUTER_RING_LICHEN_TREE,
      type: CardType.ACTIVE,
      tags: [Tag.MICROBE, Tag.PLANT],
      cost: 14,
      tr: {oxygen: 1},

      metadata: {
        cardNumber: 'XB100',
        description: '打出时，从你的一张牌上支付2个微生物，在火星边缘放置1块绿地，无视通常的放置限制。',
        renderData: CardRenderer.builder((b) => {
          b.minus().resource(CardResource.MICROBE, {amount: MICROBE_COST, digit: true}).arrow().greenery().br;
          b.action('弃2张或4张牌，获得等量植物。', (ab) => {
            ab.text('2/4', Size.SMALL).cards(1).startAction.text('2/4', Size.SMALL).plants(1);
          });
        }),
      },
    });
  }

  public override bespokeCanPlay(player: IPlayer, canAffordOptions: CanAffordOptions): boolean {
    return this.availableEdgeSpaces(player, canAffordOptions).length > 0 && this.microbeCards(player).length > 0;
  }

  public override bespokePlay(player: IPlayer) {
    const microbeCards = this.microbeCards(player);
    if (microbeCards.length === 0 || this.availableEdgeSpaces(player).length === 0) {
      return undefined;
    }

    if (microbeCards.length === 1) {
      return this.payMicrobesAndPlace(player, microbeCards[0]);
    }

    return new SelectCard(
      '选择一张卡支付2个微生物',
      '支付微生物',
      microbeCards,
      {min: 1, max: 1, played: true},
    ).andThen(([card]) => this.payMicrobesAndPlace(player, card));
  }

  public canAct(player: IPlayer): boolean {
    return this.discardableCards(player).length >= SMALL_DISCARD;
  }

  public action(player: IPlayer) {
    const cards = this.discardableCards(player);
    const options: Array<SelectOption> = [];
    if (cards.length >= SMALL_DISCARD) {
      options.push(this.discardForPlants(player, cards, SMALL_DISCARD));
    }
    if (cards.length >= LARGE_DISCARD) {
      options.push(this.discardForPlants(player, cards, LARGE_DISCARD));
    }

    if (options.length === 0) {
      return undefined;
    }
    if (options.length === 1) {
      return options[0].cb(undefined);
    }
    return new OrOptions(...options);
  }

  private microbeCards(player: IPlayer): Array<ICard> {
    return player.getResourceCards(CardResource.MICROBE)
      .filter((card) => card.resourceCount >= MICROBE_COST && card.protectedResources !== true);
  }

  private availableEdgeSpaces(player: IPlayer, canAffordOptions?: CanAffordOptions) {
    const board = player.game.board;
    const availableLand = board.getAvailableSpacesOnLand(player, canAffordOptions);
    // getEdges contains every geometric edge space, including reserved ocean
    // spaces.  Intersect with normal land availability to preserve legal map
    // occupancy/reservation rules while ignoring greenery adjacency rules.
    return board.getEdges().filter((space) => availableLand.includes(space));
  }

  private payMicrobesAndPlace(player: IPlayer, source: ICard) {
    const spaces = this.availableEdgeSpaces(player);
    if (source.resourceCount < MICROBE_COST || spaces.length === 0) {
      return undefined;
    }

    player.removeResourceFrom(source, MICROBE_COST, {log: true});
    return new SelectSpace('选择火星外圈的绿化空间', spaces)
      .andThen((space) => {
        player.game.addGreenery(player, space);
        return undefined;
      });
  }

  private discardableCards(player: IPlayer): Array<IProjectCard> {
    return player.cardsInHand.filter((card) => card !== this);
  }

  private discardForPlants(player: IPlayer, cards: Array<IProjectCard>, count: number): SelectOption {
    return new SelectOption(`弃${count}张牌获得${count}个植物`, '弃牌')
      .andThen(() => {
        const selection = new SelectCard(
          `选择${count}张牌弃置`,
          '弃牌',
          cards,
          {min: count, max: count, played: false},
        );
        return selection.andThen((selected) => {
          for (const card of selected) {
            player.discardCardFromHand(card, {log: true});
          }
          player.stock.add(Resource.PLANTS, count, {log: true, from: {card: this}});
          return undefined;
        });
      });
  }
}
