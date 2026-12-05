import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  MELTDOWN_ODDS,
  MeltdownDependencies,
  meltdown,
} from '../../lib/meltdown';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  CityImprovementRegistry,
  instance as cityImprovementRegistryInstance,
} from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { FusionPower } from '@civ-clone/civ1-science/Advances';
import { MELTDOWN_RULE } from '../../RuleIds';
import { NuclearPlant } from '../../CityImprovements';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import { Production } from '../../Yields';
import Yield from '@civ-clone/core-yield/Yield';
import { inCivilDisorder } from '@civ-clone/base-city-happiness/lib/civilDisorder';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';
import { instance as rngInstance } from '@civ-clone/core-random';

export interface MeltdownRuleDependencies extends MeltdownDependencies {
  clientRegistry?: ClientRegistry;
  playerResearchRegistry?: PlayerResearchRegistry;
}

// A Nuclear Plant in a city of the human's in civil disorder, whose player doesn't know Fusion Power, melts down 1 time
//  in 3 (`lib/meltdown`, civ-clone/web-renderer#1280). As v474.05 (civd `CITYMGT.C` ~1855), after the pollution roll and,
//  as it, only for the human's cities (`if (selected_owner == civnow)`):
//
//    if ((townbuf[city].status & CITY_DISORDER) && (townbuf[city].buildings & HAS_NUCLEAR_PLANT) && rand_scaled(3) == 0 && has_tech(selected_owner, 66) == 0) {
//
// The disorder is the city's this turn, from the turn's yields, as civ1-city-happiness's rules have it.
export const getRules = (
  dependencies: MeltdownRuleDependencies = {}
): ProcessYield[] => {
  const {
    cityImprovementRegistry = cityImprovementRegistryInstance,
    clientRegistry = clientRegistryInstance,
    playerResearchRegistry = playerResearchRegistryInstance,
    randomNumberGenerator = rngInstance,
    ruleRegistry = ruleRegistryInstance,
  } = dependencies;

  return [
    new ProcessYield(
      MELTDOWN_RULE,
      // Once a turn: the consolidated shields are processed once per city.
      new Criterion(
        (cityYield: Yield): boolean => cityYield instanceof Production
      ),
      new Criterion((cityYield: Yield, city: City): boolean =>
        isHuman(city.player(), clientRegistry)
      ),
      new Criterion((cityYield: Yield, city: City): boolean =>
        cityImprovementRegistry
          .getByCity(city)
          .some(
            (improvement: CityImprovement): boolean =>
              improvement instanceof NuclearPlant
          )
      ),
      new Criterion(
        (cityYield: Yield, city: City): boolean =>
          !playerResearchRegistry
            .getByPlayer(city.player())
            .completed(FusionPower)
      ),
      new Criterion(
        (cityYield: Yield, city: City, cityYields: Yield[]): boolean =>
          inCivilDisorder(city, cityYields, ruleRegistry)
      ),
      // The roll only once every condition holds, so nothing else's rolls move.
      new Effect((cityYield: Yield, city: City): void => {
        if (randomNumberGenerator() < MELTDOWN_ODDS) {
          meltdown(city, {
            ...dependencies,
            cityImprovementRegistry,
            randomNumberGenerator,
            ruleRegistry,
          });
        }
      }),
      new Description({
        type: 'meltdown',
        subject: NuclearPlant,
        until: FusionPower,
      })
    ),
  ];
};

export default getRules;
