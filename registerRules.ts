import { buildRequirements, describedRequirements } from './Requirements';
import {
  deriveBuildRules,
  hydroPlantSiteRule,
  notBuiltRule,
} from './Rules/City/build';
import cityBuildCost from './Rules/City/build-cost';
import cityBuildPriority from './Rules/City/build-priority';
import cityCaptured from './Rules/City/captured';
import cityCost from './Rules/City/cost';
import cityCreated from './Rules/City/created';
import cityDestroyed from './Rules/City/destroyed';
import cityGrow from './Rules/City/grow';
import cityLost from './Rules/City/lost';
import cityMeltdown from './Rules/City/meltdown';
import cityPollution from './Rules/City/pollution';
import cityPollutionDivisor from './Rules/City/pollution-divisor';
import cityImprovementCreated from './Rules/CityImprovement/created';
import cityImprovementDestroyed from './Rules/CityImprovement/destroyed';
import cityYield from './Rules/City/yield';
import cityYieldModifier from './Rules/City/yield-modifier';
import playerPaysUpkeep from './Rules/Player/pays-upkeep';
import playerResearchComplete from './Rules/Player/research-complete';
import unitCreated from './Rules/Unit/created';
import { Game, defaultGame } from '@civ-clone/core-game';

export const register = (game: Game): void => {
  game.rules.register(notBuiltRule(game.cityImprovements));

  // Which improvements a city may build, from the entries in `Requirements`: their rules land where the build rules
  //  always were, between the rules above and below, so nothing else moves in the order rules run
  //  (civ-clone/web-renderer#37).
  game.requirements.add(
    deriveBuildRules(game.cityImprovements, game.playerResearch),
    ...buildRequirements
  );
  game.requirements.add(null, ...describedRequirements);

  game.rules.register(
    hydroPlantSiteRule(),
    ...cityBuildCost(),
    ...cityCaptured(game.cityImprovements, game.rng),
    ...cityBuildPriority(
      game.cityGrowth,
      game.cityImprovements,
      game.interactions,
      game.playerResearch,
      game.cities,
      game.units,
      game.difficulty,
      game.clients,
      game.rules
    ),
    ...cityCost(
      game.cityImprovements,
      game.playerResearch,
      game.difficulty,
      game.clients,
      game.rules
    ),
    ...playerPaysUpkeep(game.clients),
    ...cityCreated(game.cities, game.cityImprovements, game.rules),
    ...cityDestroyed(game.cityImprovements),
    ...cityGrow(game.cityImprovements),
    ...cityLost(game.cityImprovements, game.engine),
    ...cityPollution(
      game.cities,
      game.cityImprovements,
      game.cityGrowth,
      game.playerResearch,
      game.tileImprovements,
      game.difficulty,
      game.rules,
      game.engine,
      game.rng,
      game.clients
    ),
    // After the pollution roll, as v474.05, by its priority (civ-clone/web-renderer#1280).
    ...cityMeltdown({
      cityGrowthRegistry: game.cityGrowth,
      cityImprovementRegistry: game.cityImprovements,
      cityRegistry: game.cities,
      clientRegistry: game.clients,
      engine: game.engine,
      playerResearchRegistry: game.playerResearch,
      randomNumberGenerator: game.rng,
      ruleRegistry: game.rules,
      tileImprovementRegistry: game.tileImprovements,
    }),
    ...cityPollutionDivisor(game.cityImprovements),
    ...cityImprovementCreated(game.cityImprovements, game.engine),
    ...cityImprovementDestroyed(game.cityImprovements, game.engine),
    ...cityYield(game.cityImprovements),
    ...cityYieldModifier(game.cityImprovements),
    ...playerResearchComplete(game.cityImprovements, game.cities, game.engine),
    ...unitCreated(game.cityImprovements, game.unitImprovements, game.rules)
  );
};

// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
register(defaultGame);

export default register;
