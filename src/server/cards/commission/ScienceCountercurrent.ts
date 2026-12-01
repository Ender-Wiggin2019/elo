import {CardName} from '../../../common/cards/CardName';
import {CardResource} from '../../../common/CardResource';
import {CardType} from '../../../common/cards/CardType';
import {Size} from '../../../common/cards/render/Size';
import {PartyName} from '../../../common/turmoil/PartyName';
import {Tag} from '../../../common/cards/Tag';
import {IPlayer} from '../../IPlayer';
import {Card} from '../Card';
import {IActionCard} from '../ICard';
import {IProjectCard} from '../IProjectCard';
import {CardRenderer} from '../render/CardRenderer';

export class ScienceCountercurrent extends Card implements IProjectCard, IActionCard {
  constructor() {
    super({
      name: CardName.SCIENCE_COUNTERCURRENT,
      type: CardType.ACTIVE,
      tags: [Tag.SCIENCE],
      cost: 15,
      resourceType: CardResource.SCIENCE,
      requirements: {party: PartyName.REDS},

      metadata: {
        cardNumber: 'XB87',
        renderData: CardRenderer.builder((b) => {
          b.effect('每次提升TR，在本牌增加1个科学资源（多格也仅触发一次）。', (eb) => {
            eb.tr(1).startEffect.resource(CardResource.SCIENCE);
          }).br;
          b.action('消耗1科学，抽3留1弃2。', (eb) => {
            eb.resource(CardResource.SCIENCE, {size: Size.SMALL}).startAction.cards(3, {size: Size.SMALL}).asterix();
          });
        }),
      },
    });
  }

  public onIncreaseTerraformRatingByAnyPlayer(cardOwner: IPlayer, player: IPlayer, steps: number): void {
    if (cardOwner !== player || steps <= 0) {
      return;
    }

    player.addResourceTo(this, {qty: 1, log: true, from: {card: this}});
  }

  public canAct(player: IPlayer): boolean {
    return this.resourceCount > 0 && player.game.projectDeck.canDraw(1);
  }

  public action(player: IPlayer): undefined {
    player.removeResourceFrom(this, 1, {log: true});
    player.drawCardKeepSome(3, {keepMax: 1});
    return undefined;
  }
}
