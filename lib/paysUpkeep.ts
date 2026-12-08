import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import PaysUpkeep from '../Rules/PaysUpkeep';
import Player from '@civ-clone/core-player/Player';

/**
 * Whether `player` is charged upkeep for its cities' improvements: some `PaysUpkeep` rule says so. Where no such rule
 *  is in force, every player is, as before there were any.
 */
export const paysUpkeep = (
  player: Player,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): boolean => {
  const rules = ruleRegistry
    .get(PaysUpkeep)
    .filter((rule): boolean => rule.enabled());

  return (
    rules.length === 0 ||
    rules.some((rule): boolean => rule.validate(player) && rule.process(player))
  );
};

export default paysUpkeep;
