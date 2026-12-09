import {
  CityImprovementRegistry,
  instance as cityImprovementRegistryInstance,
} from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  capitalOf,
  capturing,
  lostWithCity,
  replaced,
} from '../../lib/palaceChanged';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Criterion from '@civ-clone/core-rule/Criterion';
import Destroyed from '@civ-clone/core-city-improvement/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Palace } from '../../CityImprovements';

export const getRules = (
  cityImprovementRegistry: CityImprovementRegistry = cityImprovementRegistryInstance,
  engine: Engine = engineInstance
): Destroyed[] => [
  // A Palace sold or sabotaged moves its player's capital (civ-clone/web-renderer#460). One that goes with its city is
  //  told once core-city says whose loss it was (`Rules/City/lost`), and one a new Palace replaced is told by that.
  new Destroyed(
    'civ1-city-improvement:city-improvement/destroyed/palace-changed',
    new Criterion(
      (improvement: CityImprovement): boolean =>
        improvement instanceof Palace && !replaced.has(improvement)
    ),
    new Effect((palace: CityImprovement): void => {
      const city = palace.city();

      if (city.destroyed() || capturing.has(city)) {
        lostWithCity.add(city);

        return;
      }

      engine.emit(
        'palace:changed',
        city.player(),
        city,
        capitalOf(city.player(), cityImprovementRegistry)
      );
    })
  ),
];

export default getRules;
