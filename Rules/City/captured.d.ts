import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import Captured from '@civ-clone/core-city/Rules/Captured';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
export declare const CAPTURED_LOSSES_RULE =
  'civ1-city-improvement:city/captured/lose-improvements';
/**
 * Civ1's improvements in v474.05's order, each at its bit of a city's `buildings` (civd `GAME.C` `improvements[]`, the
 *  first at bit 0), as `capunit` masks them.
 */
export declare const BUILDING_BITS: (typeof CityImprovement)[];
/** Lost on every capture: `~(HAS_PALACE | HAS_TEMPLE | HAS_COURTHOUSE | HAS_CATHEDRAL)`. */
export declare const ALWAYS_LOST: (typeof CityImprovement)[];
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
export declare const getRules: (
  cityImprovementRegistry?: CityImprovementRegistry,
  randomNumberGenerator?: () => number
) => Captured[];
export default getRules;
