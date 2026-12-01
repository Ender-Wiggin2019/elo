import {CardName} from '../../../common/cards/CardName';
import {MAX_OXYGEN_LEVEL} from '../../../common/constants';
import {Units} from '../../../common/Units';
import {Board} from '../../boards/Board';
import {Space} from '../../boards/Space';
import {Resource} from '../../../common/Resource';
import {Tag} from '../../../common/cards/Tag';
import {CanAffordOptions, IPlayer} from '../../IPlayer';
import {SelectSpace} from '../../inputs/SelectSpace';
import {CardRenderer} from '../render/CardRenderer';
import {CorporationCard} from '../corporation/CorporationCard';
import {IActionCard} from '../ICard';

const STARTING_MEGACREDITS = 37;
const STARTING_PLANTS = 2;
const PLANTS_COST = 6;

export class TidalForestry extends CorporationCard implements IActionCard {
  constructor() {
    super({
      name: CardName.TIDAL_FORESTRY,
      tags: [Tag.MARS, Tag.PLANT],
      startingMegaCredits: STARTING_MEGACREDITS,
      behavior: {
        stock: {plants: STARTING_PLANTS},
      },
      firstAction: {
        text: '在海洋保留区放置1个海洋。',
        ocean: {on: 'ocean'},
      },

      metadata: {
        cardNumber: 'XB106',
        description: '首行动在海洋保留区放置1个海洋。',
        renderData: CardRenderer.builder((b) => {
          b.megacredits(STARTING_MEGACREDITS).plants(STARTING_PLANTS).oceans(1).br;
          b.corpBox('effect-action', (cea) => {
            cea.effect('你放置板块时，每个相邻海洋额外奖励1植物。', (eb) => {
              eb.emptyTile().oceans(1).startEffect.megacredits(2).plants(1);
            });
            cea.action(`花费${PLANTS_COST}个植物，在邻海空地放置1块绿地，无须邻接自己的板块。`, (eb) => {
              eb.plants(PLANTS_COST).startAction.greenery();
            });
          });
        }),
      },
    });
  }

  /**
   * The inherited behavior executor would offer an empty SelectSpace when a
   * map has no ocean reserve left (or the ocean track is full).  A first
   * action may be skipped in that case, so avoid queuing an impossible input.
   */
  public override initialAction(player: IPlayer) {
    if (!player.game.canAddOcean() || player.game.board.getAvailableSpacesForOcean(player).length === 0) {
      return undefined;
    }
    return super.initialAction(player);
  }

  public canAct(player: IPlayer): boolean {
    if (player.plants < PLANTS_COST) {
      return false;
    }
    const canAffordOptions = this.placementCanAffordOptions(player);
    return player.canAfford(canAffordOptions) && this.availableSpaces(player, canAffordOptions).length > 0;
  }

  public action(player: IPlayer) {
    const canAffordOptions = this.placementCanAffordOptions(player);
    const spaces = this.availableSpaces(player, canAffordOptions);
    if (player.plants < PLANTS_COST || !player.canAfford(canAffordOptions) || spaces.length === 0) {
      return undefined;
    }

    player.stock.deduct(Resource.PLANTS, PLANTS_COST, {log: true, from: {card: this}});
    return new SelectSpace('选择邻海的绿化空间', spaces)
      .andThen((space) => {
        player.game.addGreenery(player, space);
        return undefined;
      });
  }

  /**
   * This action ignores the normal greenery requirement to touch one of the
   * owner's tiles, but still uses legal land spaces and Wetlands' Red City
   * restriction.  Wetlands and all ocean derivatives count as oceans here.
   */
  public availableSpaces(player: IPlayer, canAffordOptions?: CanAffordOptions): ReadonlyArray<Space> {
    const board = player.game.board;
    const spaces = board.getAvailableSpacesOnLand(player, canAffordOptions)
      .filter((space) => space.tile === undefined)
      .filter((space) => board.getAdjacentSpaces(space).some(Board.isOceanSpace));
    return board.filterSpacesAroundRedCity(spaces);
  }

  private placementCanAffordOptions(player: IPlayer): CanAffordOptions {
    return {
      cost: 0,
      tr: player.game.getOxygenLevel() < MAX_OXYGEN_LEVEL ? {oxygen: 1} : {},
      reserveUnits: Units.of({plants: PLANTS_COST}),
    };
  }
}
