import { CityGrowthRegistry } from '@civ-clone/core-city-growth/CityGrowthRegistry';
import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { Engine } from '@civ-clone/core-engine/Engine';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import City from '@civ-clone/core-city/City';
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
export declare const MELTDOWN_ODDS: number;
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
export declare const meltdown: (
  city: City,
  {
    cityGrowthRegistry,
    cityImprovementRegistry,
    cityRegistry,
    engine,
    randomNumberGenerator,
    ruleRegistry,
    tileImprovementRegistry,
  }?: MeltdownDependencies
) => void;
export default meltdown;
