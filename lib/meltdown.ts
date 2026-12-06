import {
  CityGrowthRegistry,
  instance as cityGrowthRegistryInstance,
} from '@civ-clone/core-city-growth/CityGrowthRegistry';
import {
  CityImprovementRegistry,
  instance as cityImprovementRegistryInstance,
} from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  TileImprovementRegistry,
  instance as tileImprovementRegistryInstance,
} from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { NuclearPlant } from '../CityImprovements';
import { Pollution } from '@civ-clone/civ1-world/TileImprovements';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { instance as rngInstance } from '@civ-clone/core-random';

export interface MeltdownDependencies {
  cityGrowthRegistry?: CityGrowthRegistry;
  cityImprovementRegistry?: CityImprovementRegistry;
  cityRegistry?: CityRegistry;
  engine?: Engine;
  randomNumberGenerator?: () => number;
  ruleRegistry?: RuleRegistry;
  tileImprovementRegistry?: TileImprovementRegistry;
}

/** A Nuclear Plant melts down 1 time in 3 (civd `CITYMGT.C` ~1856, `rand_scaled(3) == 0`). */
export const MELTDOWN_ODDS = 1 / 3;

/**
 * A Nuclear Plant's meltdown in `city` (civd `CITYMGT.C` ~1855, civ-clone/web-renderer#1280). The client is told
 *  (`city:nuclear-meltdown`, with the city, as for Civilization II's), then `nuke_fallout` (`BATTLE.C` ~317) goes off
 *  over the city's square and the 8 around it, as after a nuclear attack but with no unit destroyed:
 *
 * - each city there loses half its size, rounded down (`townbuf[c].size -= townbuf[c].size / 2;`), as civ1-unit's
 *   `halveCity`;
 * - each land square without a city or pollution is polluted 2 times in 3 (`rand_scaled(3)`), as civ1-unit's
 *   `unit/detonated/fallout`.
 *
 * Then the plant is lost (`townbuf[city].buildings &= ~HAS_NUCLEAR_PLANT;`).
 */
export const meltdown = (
  city: City,
  {
    cityGrowthRegistry = cityGrowthRegistryInstance,
    cityImprovementRegistry = cityImprovementRegistryInstance,
    cityRegistry = cityRegistryInstance,
    engine = engineInstance,
    randomNumberGenerator = rngInstance,
    ruleRegistry = ruleRegistryInstance,
    tileImprovementRegistry = tileImprovementRegistryInstance,
  }: MeltdownDependencies = {}
): void => {
  const plants = cityImprovementRegistry
      .getByCity(city)
      .filter(
        (improvement: CityImprovement): boolean =>
          improvement instanceof NuclearPlant
      ),
    cause = plants[0] ?? null,
    area = [city.tile(), ...city.tile().getNeighbours()];

  engine.emit('city:nuclear-meltdown', city);

  area.forEach((tile: Tile): void => {
    const cityThere = cityRegistry.getByTile(tile);

    if (cityThere === null) {
      return;
    }

    const cityGrowth = cityGrowthRegistry.getByCity(cityThere),
      loss = Math.floor(cityGrowth.size() / 2);

    for (let i = 0; i < loss; i++) {
      cityGrowth.shrink(cause);
    }
  });

  area
    .filter(
      (tile: Tile): boolean =>
        tile.isLand() &&
        cityRegistry.getByTile(tile) === null &&
        !tileImprovementRegistry
          .getByTile(tile)
          .some(
            (improvement: TileImprovement): boolean =>
              improvement instanceof Pollution
          )
    )
    .forEach((tile: Tile): void => {
      if (randomNumberGenerator() >= 2 / 3) {
        return;
      }

      // Building it processes `Built`, which puts it on the tile.
      new Pollution(tile, ruleRegistry);
    });

  plants.forEach((plant: CityImprovement): void => plant.destroy());
};

export default meltdown;
