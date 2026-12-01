import {expect} from 'chai';
import {CardName} from '../../../src/common/cards/CardName';
import {Tag} from '../../../src/common/cards/Tag';
import {PartyName} from '../../../src/common/turmoil/PartyName';
import {TileType} from '../../../src/common/TileType';
import {SpaceType} from '../../../src/common/boards/SpaceType';
import {IGame} from '../../../src/server/IGame';
import {TidalForestry} from '../../../src/server/cards/commission/TidalForestry';
import {SelectSpace} from '../../../src/server/inputs/SelectSpace';
import {TestPlayer} from '../../TestPlayer';
import {testGame} from '../../TestGame';
import {EmptyBoard} from '../../testing/EmptyBoard';
import {addOcean, cast, runAllActions, setRulingParty} from '../../TestingUtils';

describe('TidalForestry', () => {
  let game: IGame;
  let player: TestPlayer;
  let otherPlayer: TestPlayer;
  let card: TidalForestry;

  beforeEach(() => {
    [game, player, otherPlayer] = testGame(2, {skipInitialShuffling: true});
    game.board = EmptyBoard.newInstance();
    game.board.getSpaceOrThrow('15').spaceType = SpaceType.OCEAN;
    game.board.getSpaceOrThrow('16').spaceType = SpaceType.OCEAN;
    card = new TidalForestry();
    player.playedCards.push(card);
  });

  it('has the commission metadata, starting resources, and tags', () => {
    expect(card.name).eq(CardName.TIDAL_FORESTRY);
    expect(card.startingMegaCredits).eq(37);
    expect(card.tags).deep.eq([Tag.MARS, Tag.PLANT]);
    expect(card.metadata.cardNumber).eq('XB106');
  });

  it('places its initial ocean when an ocean reserve space is available', () => {
    const [initialGame, initialPlayer] = testGame(1, {skipInitialShuffling: true});
    const initialCard = new TidalForestry();
    initialPlayer.playCorporationCard(initialCard);
    expect(initialPlayer.plants).eq(2);

    initialPlayer.defer(initialCard.initialAction(initialPlayer));
    runAllActions(initialGame);
    const input = cast(initialPlayer.popWaitingFor(), SelectSpace);
    expect(input.spaces.every((space) => space.spaceType === SpaceType.OCEAN)).is.true;

    const space = input.spaces[0];
    input.cb(space);
    runAllActions(initialGame);
    expect(space.tile?.tileType).eq(TileType.OCEAN);
  });

  it('skips its initial ocean action when no ocean reserve exists', () => {
    expect(card.initialAction(player)).is.undefined;
  });

  it('offers empty land next to an ocean without requiring the owner adjacency rule', () => {
    addOcean(otherPlayer, '15');
    expect(card.availableSpaces(player).length).greaterThan(0);
    expect(card.availableSpaces(player).every((space) => space.tile === undefined)).is.true;
    expect(card.canAct(player)).is.false;

    player.plants = 6;
    expect(card.canAct(player)).is.true;
  });

  it('spends six plants and gains one plant per adjacent ocean', () => {
    addOcean(otherPlayer, '15');
    addOcean(otherPlayer, '16');
    player.plants = 6;

    const destination = card.availableSpaces(player)
      .find((space) => game.board.getAdjacentSpaces(space).filter((adjacent) => adjacent.spaceType === SpaceType.OCEAN).length === 2);
    expect(destination).is.not.undefined;
    const input = cast(card.action(player), SelectSpace);
    expect(player.plants).eq(0);
    input.cb(destination!);
    runAllActions(game);

    expect(destination!.tile?.tileType).eq(TileType.GREENERY);
    expect(player.plants).eq(2);
    expect(player.megaCredits).eq(4);
  });

  it('keeps Wetlands-style Red City restrictions', () => {
    addOcean(otherPlayer, '15');
    addOcean(otherPlayer, '16');
    game.simpleAddTile(otherPlayer, game.board.getSpaceOrThrow('10'), {tileType: TileType.RED_CITY, card: CardName.RED_CITY});

    const redCity = game.board.getSpaceOrThrow('10');
    expect(card.availableSpaces(player).every((space) => !game.board.getAdjacentSpaces(redCity).includes(space))).is.true;
  });

  it('does not act without six plants or a legal destination', () => {
    addOcean(otherPlayer, '15');
    player.plants = 5;
    expect(card.canAct(player)).is.false;
    expect(card.action(player)).is.undefined;

    player.plants = 6;
    for (const space of game.board.getSpaces(SpaceType.LAND)) {
      game.simpleAddTile(otherPlayer, space, {tileType: TileType.GREENERY});
    }
    expect(card.canAct(player)).is.false;
    expect(card.action(player)).is.undefined;
  });

  it('does not grant the bonus to another player placing a tile', () => {
    addOcean(otherPlayer, '15');
    player.plants = 0;
    const destination = game.board.getAvailableSpacesOnLand(otherPlayer)
      .find((space) => game.board.getAdjacentSpaces(space).some((adjacent) => adjacent.spaceType === SpaceType.OCEAN));
    expect(destination).is.not.undefined;

    game.addGreenery(otherPlayer, destination!);
    runAllActions(game);
    expect(player.plants).eq(0);
  });

  it('checks the Reds oxygen payment while reserving six plants for the action', () => {
    const [redsGame, redsPlayer, redsOtherPlayer] = testGame(2, {turmoilExtension: true, skipInitialShuffling: true});
    redsGame.board = EmptyBoard.newInstance();
    redsGame.board.getSpaceOrThrow('15').spaceType = SpaceType.OCEAN;
    setRulingParty(redsGame, PartyName.REDS, 'rp01');
    const redsCard = new TidalForestry();
    redsPlayer.playedCards.push(redsCard);
    addOcean(redsOtherPlayer, '15');
    redsPlayer.plants = 6;

    redsPlayer.megaCredits = 2;
    expect(redsCard.canAct(redsPlayer)).is.false;
    expect(redsPlayer.plants).eq(6);

    redsPlayer.megaCredits = 3;
    expect(redsCard.canAct(redsPlayer)).is.true;
    cast(redsCard.action(redsPlayer), SelectSpace);
    expect(redsPlayer.plants).eq(0);
  });
});
