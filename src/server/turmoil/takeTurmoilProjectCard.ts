import {IGame} from '../IGame';
import {IProjectCard} from '../cards/IProjectCard';
import {TURMOIL_CARD_MANIFEST} from '../cards/turmoil/TurmoilCardManifest';

/** Search for a Turmoil project without discarding the intervening projects. */
export function takeTurmoilProjectCard(game: IGame): IProjectCard | undefined {
  const deck = game.projectDeck;
  const findMatch = () => deck.drawPile.findIndex((card) => TURMOIL_CARD_MANIFEST.projectCards[card.name] !== undefined);
  let index = findMatch();
  if (index < 0) {
    game.log('The project deck has no Turmoil cards, so the discard pile is being reshuffled to form a new deck.');
    deck.shuffle();
    index = findMatch();
  }
  return index < 0 ? undefined : deck.drawPile.splice(index, 1)[0];
}
