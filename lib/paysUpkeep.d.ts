import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Player from '@civ-clone/core-player/Player';
/**
 * Whether `player` is charged upkeep for its cities' improvements: some `PaysUpkeep` rule says so. Where no such rule
 *  is in force, every player is, as before there were any: a rule set that takes a rule's place has to put another in
 *  it, or switching the last one off charges everyone.
 */
export declare const paysUpkeep: (
  player: Player,
  ruleRegistry?: RuleRegistry
) => boolean;
export default paysUpkeep;
