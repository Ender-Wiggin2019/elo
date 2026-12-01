import {CardName} from '../../../common/cards/CardName';
import {CardType} from '../../../common/cards/CardType';
import {Size} from '../../../common/cards/render/Size';
import {Resource} from '../../../common/Resource';
import {Tag} from '../../../common/cards/Tag';
import {IPlayer} from '../../IPlayer';
import {PlayerInput} from '../../PlayerInput';
import {OrOptions} from '../../inputs/OrOptions';
import {SelectCard} from '../../inputs/SelectCard';
import {Card} from '../Card';
import {IActionCard} from '../ICard';
import {IProjectCard} from '../IProjectCard';
import {CardRenderer} from '../render/CardRenderer';

export class PlasmaFurnace extends Card implements IProjectCard, IActionCard {
  constructor() {
    super({
      name: CardName.PLASMA_FURNACE,
      type: CardType.ACTIVE,
      tags: [Tag.POWER, Tag.BUILDING],
      cost: 12,
      victoryPoints: {tag: Tag.POWER, per: 2},

      metadata: {
        cardNumber: 'XB105',
        renderData: CardRenderer.builder((b) => {
          b.action('弃X张建筑标签牌，获得X钢铁或X电力。', (ab) => {
            ab.text('X', Size.SMALL).cards(1, {secondaryTag: Tag.BUILDING, size: Size.SMALL})
              .startAction.text('X', Size.SMALL).steel(1, {size: Size.SMALL})
              .or(Size.SMALL).text('X', Size.SMALL).energy(1, {size: Size.SMALL});
          }).br;
          b.vpText('每2个电力标签（包括此卡）计1 VP。');
        }),
      },
    });
  }

  public canAct(player: IPlayer): boolean {
    return this.getDiscardableBuildingCards(player).length > 0;
  }

  public action(player: IPlayer): PlayerInput | undefined {
    const cards = this.getDiscardableBuildingCards(player);
    if (cards.length === 0) {
      return undefined;
    }

    const selectCards = (resource: Resource, resourceName: string) => new SelectCard(
      `选择弃置建筑标签牌以获得${resourceName}`,
      `获得${resourceName}`,
      cards,
      {min: 1, max: cards.length, played: false, showSelectAll: true},
    ).andThen((selectedCards) => {
      for (const card of selectedCards) {
        player.discardCardFromHand(card, {log: true});
      }
      player.stock.add(resource, selectedCards.length, {log: true, from: {card: this}});
      return undefined;
    });

    return new OrOptions(
      selectCards(Resource.STEEL, '钢铁'),
      selectCards(Resource.ENERGY, '电力'),
    );
  }

  private getDiscardableBuildingCards(player: IPlayer) {
    return player.cardsInHand.filter((card) => card !== this && card.tags.includes(Tag.BUILDING));
  }
}
