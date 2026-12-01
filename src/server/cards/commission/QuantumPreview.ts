import {CardName} from '../../../common/cards/CardName';
import {CardType} from '../../../common/cards/CardType';
import {Tag} from '../../../common/cards/Tag';
import {IPlayer} from '../../IPlayer';
import {SelectCard} from '../../inputs/SelectCard';
import {Card} from '../Card';
import {IProjectCard} from '../IProjectCard';
import {CardRenderer} from '../render/CardRenderer';

export class QuantumPreview extends Card implements IProjectCard {
  constructor() {
    super({
      name: CardName.QUANTUM_PREVIEW,
      type: CardType.ACTIVE,
      cost: 9,
      tags: [Tag.SCIENCE, Tag.MARS],
      requirements: {tag: Tag.SCIENCE},
      victoryPoints: 1,
      metadata: {
        cardNumber: 'XB101',
        renderData: CardRenderer.builder((b) => {
          b.action('查看牌库顶的1张牌，将它弃置或放回牌库顶。', (ab) => ab.empty().startAction.cards(1).asterix());
        }),
      },
    });
  }

  public canAct(player: IPlayer): boolean {
    return player.game.projectDeck.canDraw(1);
  }

  public action(player: IPlayer) {
    const game = player.game;
    const deck = game.projectDeck;
    const top = deck.peekOrThrow(game);
    game.resettable = false;
    return new SelectCard('选中这张牌将其弃置，或留空将它放回牌库顶', '确认', [top], {min: 0, played: false})
      .andThen((discarded) => {
        if (discarded.length > 0) {
          deck.discard(deck.drawOrThrow(game));
          game.log('你弃置了${0}', (b) => b.card(top), {reservedFor: player});
        }
        return undefined;
      });
  }
}
