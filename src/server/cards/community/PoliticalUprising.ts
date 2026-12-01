import {IPlayer} from '../../IPlayer';
import {PreludeCard} from '../prelude/PreludeCard';
import {IProjectCard} from '../IProjectCard';
import {CardName} from '../../../common/cards/CardName';
import {takeTurmoilProjectCard} from '../../turmoil/takeTurmoilProjectCard';
import {CardRenderer} from '../render/CardRenderer';
import {AltSecondaryTag} from '../../../common/cards/render/AltSecondaryTag';
import {DrawCards} from '../../deferredActions/DrawCards';

export class PoliticalUprising extends PreludeCard implements IProjectCard {
  constructor() {
    super({
      name: CardName.POLITICAL_UPRISING,

      behavior: {
        turmoil: {sendDelegates: {count: 4, manyParties: true}},
      },

      metadata: {
        cardNumber: 'Y03',
        renderData: CardRenderer.builder((b) => {
          b.delegates(4).br.br;
          b.cards(1, {secondaryTag: AltSecondaryTag.TURMOIL});
        }),
        description: 'Place 4 delegates in any parties. Draw a Turmoil card.',
      },
    });
  }

  public override bespokePlay(player: IPlayer) {
    this.drawTurmoilCard(player);
    return undefined;
  }

  private drawTurmoilCard(player: IPlayer) {
    const drawnCard = takeTurmoilProjectCard(player.game);
    if (drawnCard === undefined) {
      player.game.log('${0} played ${1} to find a Turmoil card but none were found.', (b) => b.player(player).card(this));
    } else {
      player.cardsInHand.push(drawnCard);
      DrawCards.notifyDrawn(player, 1);
      player.game.log('${0} drew ${1}', (b) => b.player(player).card(drawnCard));
    }

    return undefined;
  }
}
