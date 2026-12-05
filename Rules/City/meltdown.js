'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.getRules = exports.MELTDOWN_PRIORITY = void 0;
const ClientRegistry_1 = require('@civ-clone/core-client/ClientRegistry');
const meltdown_1 = require('../../lib/meltdown');
const PlayerResearchRegistry_1 = require('@civ-clone/core-science/PlayerResearchRegistry');
const RuleRegistry_1 = require('@civ-clone/core-rule/RuleRegistry');
const CityImprovementRegistry_1 = require('@civ-clone/core-city-improvement/CityImprovementRegistry');
const Criterion_1 = require('@civ-clone/core-rule/Criterion');
const Description_1 = require('@civ-clone/core-rule/Description');
const Effect_1 = require('@civ-clone/core-rule/Effect');
const Priority_1 = require('@civ-clone/core-rule/Priority');
const Advances_1 = require('@civ-clone/civ1-science/Advances');
const RuleIds_1 = require('../../RuleIds');
const CityImprovements_1 = require('../../CityImprovements');
const ProcessYield_1 = require('@civ-clone/core-city/Rules/ProcessYield');
const Yields_1 = require('../../Yields');
const civilDisorder_1 = require('@civ-clone/base-city-happiness/lib/civilDisorder');
const isHuman_1 = require('@civ-clone/civ1-difficulty/isHuman');
const core_random_1 = require('@civ-clone/core-random');
// A Nuclear Plant in a city of the human's in civil disorder, whose player doesn't know Fusion Power, melts down 1 time
//  in 3 (`lib/meltdown`, civ-clone/web-renderer#1280). As v474.05 (civd `CITYMGT.C` ~1855), after the pollution roll and,
//  as it, only for the human's cities (`if (selected_owner == civnow)`):
//
//    if ((townbuf[city].status & CITY_DISORDER) && (townbuf[city].buildings & HAS_NUCLEAR_PLANT) && rand_scaled(3) == 0 && has_tech(selected_owner, 66) == 0) {
//
// The disorder is the city's this turn, from the turn's yields, as civ1-city-happiness's rules have it.
//
// `MELTDOWN_PRIORITY`, its effect after every `Low` `ProcessYield` rule's: after the pollution roll, whichever rule makes it
//  (civ1-enhanced's, for every city, supersedes this package's), and after civ1-city-happiness settles a city captured
//  into disorder. v474.05 clears that disorder once its citizens are content (`CITYMGT.C` ~1744) before the meltdown
//  check, so a captured city melts down only if its citizens are in disorder too.
exports.MELTDOWN_PRIORITY = 3500;
const getRules = (dependencies = {}) => {
  const {
    cityImprovementRegistry = CityImprovementRegistry_1.instance,
    clientRegistry = ClientRegistry_1.instance,
    playerResearchRegistry = PlayerResearchRegistry_1.instance,
    randomNumberGenerator = core_random_1.instance,
    ruleRegistry = RuleRegistry_1.instance,
  } = dependencies;
  return [
    new ProcessYield_1.default(
      RuleIds_1.MELTDOWN_RULE,
      new Priority_1.default(exports.MELTDOWN_PRIORITY),
      // Once a turn: the consolidated shields are processed once per city.
      new Criterion_1.default(
        (cityYield) => cityYield instanceof Yields_1.Production
      ),
      new Criterion_1.default((cityYield, city) =>
        (0, isHuman_1.default)(city.player(), clientRegistry)
      ),
      new Criterion_1.default((cityYield, city) =>
        cityImprovementRegistry
          .getByCity(city)
          .some(
            (improvement) =>
              improvement instanceof CityImprovements_1.NuclearPlant
          )
      ),
      new Criterion_1.default(
        (cityYield, city) =>
          !playerResearchRegistry
            .getByPlayer(city.player())
            .completed(Advances_1.FusionPower)
      ),
      // The disorder is judged here and not in a `Criterion`: every rule's criteria are checked before any effect runs,
      //  so only here is it judged after the `Low` rules' effects. The roll only once every condition holds, so nothing
      //  else's rolls move.
      new Effect_1.default((cityYield, city, cityYields) => {
        if (
          (0, civilDisorder_1.inCivilDisorder)(
            city,
            cityYields,
            ruleRegistry
          ) &&
          randomNumberGenerator() < meltdown_1.MELTDOWN_ODDS
        ) {
          (0, meltdown_1.meltdown)(city, {
            ...dependencies,
            cityImprovementRegistry,
            randomNumberGenerator,
            ruleRegistry,
          });
        }
      }),
      new Description_1.default({
        type: 'meltdown',
        subject: CityImprovements_1.NuclearPlant,
        until: Advances_1.FusionPower,
      })
    ),
  ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=meltdown.js.map
