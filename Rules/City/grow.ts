import { Aqueduct, Granary } from '../../CityImprovements';
import {
  CityImprovementRegistry,
  instance as cityImprovementRegistryInstance,
} from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { FoodStorage } from '../../Yields';
import Grow from '@civ-clone/core-city-growth/Rules/Grow';
import { growthLimit } from '@civ-clone/base-city-growth-limit/lib/growthLimit';
import { growthLimits } from '../../lib/growthLimit';

/** The share of the food box a Granary keeps when its city grows: of a person's box, whoever's the city is. */
export const granaryStore: number = 0.5;

// v474.05 (`CityWorker.cs`): `city.FoodCount = (5 * city.ActualSize) + 5`, half of a person's food box, though a
//  computer player's box is larger or smaller with the difficulty (civ1-city's `growth-cost`).
const granaryFood = (cityGrowth: CityGrowth): number =>
  (cityGrowth.size() + 1) * 10 * granaryStore;

export const getRules: (
  cityImprovementRegistry?: CityImprovementRegistry
) => Grow[] = (
  cityImprovementRegistry: CityImprovementRegistry = cityImprovementRegistryInstance
): Grow[] => [
  // Before the limit's rule, as v474.05 fills the store at the size the city has grown to, and only then takes the citizen
  //  back: 60, not 55, in a city kept at 10 (civ-clone/web-renderer#2374).
  new Grow(
    new Criterion((cityGrowth: CityGrowth): boolean =>
      cityImprovementRegistry
        .getByCity(cityGrowth.city())
        .some(
          (improvement: CityImprovement): boolean =>
            improvement instanceof Granary
        )
    ),
    new Effect((cityGrowth: CityGrowth): void =>
      cityGrowth.add(new FoodStorage(granaryFood(cityGrowth)))
    ),
    new Description({
      type: 'growth_store',
      subject: Granary,
      value: granaryStore,
    })
  ),
  new Grow(
    // Past the limit, as it has just grown: shrinking back undoes the growth.
    new Criterion((cityGrowth: CityGrowth): boolean => {
      const limit = growthLimit(
        cityGrowth,
        growthLimits,
        cityImprovementRegistry
      );

      return limit !== null && cityGrowth.size() > limit[0];
    }),
    // The missing Aqueduct is what keeps it from growing (civ-clone/web-renderer#400).
    new Effect((cityGrowth: CityGrowth): void => cityGrowth.shrink(Aqueduct)),
    new Description(
      ...growthLimits.map(([size, Improvement]) => ({
        type: 'size_limit',
        subject: Improvement,
        value: size,
      }))
    )
  ),
];

export default getRules;
