// A civilization's capital changes (civ-clone/web-renderer#460): `palace:changed (player, from, to)` on the engine, once
//  for each change, with the old and new capital cities (either may be `null`). Raised from three places, as only those
//  know whose capital it was:
//
//  - a Palace sold or sabotaged: `Rules/CityImprovement/destroyed`, as its city's player;
//  - a Palace lost with its city, captured or destroyed: by then the city can be the capturer's, so its Palace's
//    destruction is set aside here, and `Rules/City/lost` tells it as core-city's `Lost` names the old owner;
//  - a Palace built elsewhere: `Rules/CityImprovement/created`, from the old capital to the new, once.
//
//  Nothing here is saved: each set holds only what one engine call is part way through.

import {
  CityImprovementRegistry,
  instance as cityImprovementRegistryInstance,
} from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Palace } from '../CityImprovements';
import Player from '@civ-clone/core-player/Player';

// The cities whose Palace their capture is taking: marked by the capture's rules while they destroy it.
export const capturing: WeakSet<City> = new WeakSet();

// The cities whose Palace went with them, told by `Rules/City/lost` once core-city says whose loss it was.
export const lostWithCity: WeakSet<City> = new WeakSet();

// The Palaces a new one replaced, told by the new one's rule.
export const replaced: WeakSet<CityImprovement> = new WeakSet();

// `player`'s capital: the city of their standing Palace, or `null`.
export const capitalOf = (
  player: Player,
  cityImprovementRegistry: CityImprovementRegistry = cityImprovementRegistryInstance
): City | null =>
  cityImprovementRegistry
    .getByType(Palace)
    .find(
      (palace: CityImprovement): boolean =>
        palace.city().player() === player && !palace.city().destroyed()
    )
    ?.city() ?? null;
