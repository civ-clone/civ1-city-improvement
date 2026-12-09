import {
  Aqueduct,
  Bank,
  Barracks,
  Cathedral,
  CityWalls,
  Colosseum,
  Courthouse,
  Factory,
  Granary,
  HydroPlant,
  Library,
  ManufacturingPlant,
  Marketplace,
  MassTransit,
  NuclearPlant,
  Palace,
  PowerPlant,
  RecyclingCenter,
  SdiDefence,
  Temple,
  University,
} from '../../CityImprovements';
import {
  CityImprovementRegistry,
  instance as cityImprovementRegistryInstance,
} from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import { instance as rngInstance } from '@civ-clone/core-random';
import { whileCapturing } from '@civ-clone/base-city-improvement-rules/lib/capitalChanged';
import { isRevolt } from '@civ-clone/civ1-unit/lib/revolt';

export const CAPTURED_LOSSES_RULE =
  'civ1-city-improvement:city/captured/lose-improvements';

/**
 * Civ1's improvements in v474.05's order, each at its bit of a city's `buildings` (civd `GAME.C` `improvements[]`, the
 *  first at bit 0), as `capunit` masks them.
 */
export const BUILDING_BITS: (typeof CityImprovement)[] = [
  Palace,
  Barracks,
  Granary,
  Temple,
  Marketplace,
  Library,
  Courthouse,
  CityWalls,
  Aqueduct,
  Bank,
  Cathedral,
  University,
  MassTransit,
  Colosseum,
  Factory,
  ManufacturingPlant,
  SdiDefence,
  RecyclingCenter,
  PowerPlant,
  HydroPlant,
  NuclearPlant,
];

/** Lost on every capture: `~(HAS_PALACE | HAS_TEMPLE | HAS_COURTHOUSE | HAS_CATHEDRAL)`. */
export const ALWAYS_LOST: (typeof CityImprovement)[] = [
  Palace,
  Temple,
  Courthouse,
  Cathedral,
];

/**
 * What a captured city loses of its improvements, as v474.05 (civd `CAPTURE.C` `capunit`, civ-clone/web-renderer#1004):
 *
 *      townbuf[b].buildings &= ~(HAS_PALACE | HAS_TEMPLE | HAS_COURTHOUSE | HAS_CATHEDRAL);
 *      if (c == 0)
 *          townbuf[b].buildings &= 0xaaaau >> rand_scaled(2);
 *
 * Every capture, incitement included, loses the Palace, a Temple, a Courthouse and a Cathedral. A conquest (`c == 0`)
 *  then keeps only every other improvement of the rest, by their bits: those on odd bits or those on even ones, 1 time
 *  in 2 each. The mask is 16 bits wide, so a conquest loses every improvement from SDI Defence on. Wonders aren't in
 *  `buildings`, so are kept, as is anything not of Civ1's.
 */
export const getRules: (
  cityImprovementRegistry?: CityImprovementRegistry,
  randomNumberGenerator?: () => number
) => Captured[] = (
  cityImprovementRegistry: CityImprovementRegistry = cityImprovementRegistryInstance,
  randomNumberGenerator: () => number = rngInstance
): Captured[] => [
  new Captured(
    CAPTURED_LOSSES_RULE,
    new Effect(
      (
        capturedCity: City,
        capturingPlayer: Player,
        player: Player,
        cause: unknown
      ): void => {
        const conquered = !isRevolt(cause),
          // 0 keeps the odd bits (`0xaaaa`), 1 the even ones (`0x5555`).
          shift = conquered ? Math.floor(randomNumberGenerator() * 2) : 0,
          bitOf = (improvement: CityImprovement): number =>
            BUILDING_BITS.findIndex(
              (Type: typeof CityImprovement): boolean =>
                improvement.constructor === Type
            ),
          kept = (bit: number): boolean =>
            bit < 16 && ((0xaaaa >> shift) & (1 << bit)) !== 0;

        // Its Palace is the old owner's capital, told once core-city says whose loss it was
        //  (base-city-improvement-rules' `capitalChanged`).
        whileCapturing(capturedCity, (): void =>
          cityImprovementRegistry
            .getByCity(capturedCity)
            .forEach((improvement: CityImprovement): void => {
              const bit = bitOf(improvement);

              if (bit === -1) {
                return;
              }

              if (
                ALWAYS_LOST.some(
                  (Type: typeof CityImprovement): boolean =>
                    improvement.constructor === Type
                ) ||
                (conquered && !kept(bit))
              ) {
                improvement.destroy();
              }
            })
        );
      }
    )
  ),
];

export default getRules;
