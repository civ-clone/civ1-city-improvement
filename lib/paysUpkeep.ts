import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import PaysUpkeep from '../Rules/PaysUpkeep';
import Player from '@civ-clone/core-player/Player';

/**
 * Whether `player` is charged upkeep for its cities' improvements: some `PaysUpkeep` rule says so. Where no such rule
 *  is in force, every player is, as before there were any: a rule set that takes a rule's place has to put another in
 *  it, or switching the last one off charges everyone.
 */
export const paysUpkeep = (
  player: Player,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): boolean => {
  // Only the rules switched on, which is what `get` gives (core-rule 0.1.11): asked for every improvement a city has,
  //  each time its yields are worked out, so nothing is built here.
  const rules = ruleRegistry.get(PaysUpkeep);

  return (
    rules.length === 0 ||
    rules.some(
      (rule): boolean => rule.validate(player) && rule.process(player) === true
    )
  );
};

export default paysUpkeep;
