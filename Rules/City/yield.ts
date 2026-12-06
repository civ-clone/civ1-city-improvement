import {
  CityImprovementRegistry,
  instance as cityImprovementRegistryInstance,
} from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Corruption } from '../../Yields';
import { Courthouse } from '../../CityImprovements';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import Priority from '@civ-clone/core-rule/Priority';
import Yield from '@civ-clone/core-yield/Yield';
import YieldRule from '@civ-clone/core-city/Rules/Yield';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';

export const COURTHOUSE_RULE = 'civ1-city-improvement:city/yield/courthouse';

// After civ1-city's corruption (`High`) and before the trade is split into luxuries, taxes and science (civ1-trade-rate's
//  rule, `Normal`).
export const COURTHOUSE_PRIORITY = 1500;

/**
 * A Courthouse halves its city's corruption, rounding what's left down, before the trade is split, so the trade it
 *  saves goes into luxuries, taxes and science (v474.05 `CITYMGT.C` ~860, `city_leak /= 2;` before the split,
 *  civ-clone/web-renderer#1278). As a `YieldModifier` it ran after the split, and the saved trade went nowhere.
 */
export const getRules = (
  cityImprovementRegistry: CityImprovementRegistry = cityImprovementRegistryInstance
): YieldRule[] => [
  new YieldRule(
    COURTHOUSE_RULE,
    new Priority(COURTHOUSE_PRIORITY),
    new Criterion((city: City): boolean =>
      cityImprovementRegistry
        .getByCity(city)
        .some(
          (improvement: CityImprovement): boolean =>
            improvement instanceof Courthouse
        )
    ),
    // `Corruption` is a negative yield: half the (negative) total, rounded down, given back.
    new Effect(
      (city: City, yields: Yield[]): Yield =>
        new Corruption(
          Math.floor(reduceYield(yields, Corruption) * 0.5),
          Courthouse.name
        )
    ),
    new Description({
      type: 'yield_percent',
      subject: Courthouse,
      yield: Corruption,
      value: -0.5,
      of: 'total',
    })
  ),
];

export default getRules;
