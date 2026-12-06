import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import YieldRule from '@civ-clone/core-city/Rules/Yield';
export declare const COURTHOUSE_RULE =
  'civ1-city-improvement:city/yield/courthouse';
export declare const COURTHOUSE_PRIORITY = 1500;
/**
 * A Courthouse halves its city's corruption, rounding what's left down, before the trade is split, so the trade it
 *  saves goes into luxuries, taxes and science (v474.05 `CITYMGT.C` ~860, `city_leak /= 2;` before the split,
 *  civ-clone/web-renderer#1278). As a `YieldModifier` it ran after the split, and the saved trade went nowhere.
 */
export declare const getRules: (
  cityImprovementRegistry?: CityImprovementRegistry
) => YieldRule[];
export default getRules;
