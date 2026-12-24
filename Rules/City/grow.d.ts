import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import Grow from '@civ-clone/core-city-growth/Rules/Grow';
/** The share of the food box a Granary keeps when its city grows: of a person's box, whoever's the city is. */
export declare const granaryStore: number;
export declare const getRules: (
  cityImprovementRegistry?: CityImprovementRegistry
) => Grow[];
export default getRules;
