import {
  CityImprovementRegistry,
  instance as cityImprovementRegistryInstance,
} from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import { capitalOf, lostWithCity } from '../../lib/palaceChanged';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import Lost from '@civ-clone/core-city/Rules/Lost';
import Player from '@civ-clone/core-player/Player';

export const getRules = (
  cityImprovementRegistry: CityImprovementRegistry = cityImprovementRegistryInstance,
  engine: Engine = engineInstance
): Lost[] => [
  // A capital lost with its city, captured or destroyed, is the old owner's (civ-clone/web-renderer#460): its Palace's
  //  destruction was set aside (`Rules/CityImprovement/destroyed`), as the city can be the capturer's by then.
  new Lost(
    'civ1-city-improvement:city/lost/palace-changed',
    new Effect((city: City, player: Player): void => {
      if (!lostWithCity.has(city)) {
        return;
      }

      lostWithCity.delete(city);

      engine.emit(
        'palace:changed',
        player,
        city,
        capitalOf(player, cityImprovementRegistry)
      );
    })
  ),
];

export default getRules;
