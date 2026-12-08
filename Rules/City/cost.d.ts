import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { GameDifficultyRegistry } from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import Advance from '@civ-clone/core-science/Advance';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Player from '@civ-clone/core-player/Player';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { CityImprovementMaintenanceGold } from '../../Yields';
import Cost from '@civ-clone/core-city/Rules/Cost';
export declare const maintenance: [
  typeof CityImprovement,
  typeof CityImprovementMaintenanceGold,
  number
][];
export declare const barracksMaintenance: [
  typeof CityImprovement,
  typeof CityImprovementMaintenanceGold,
  number,
  typeof Advance | null,
  typeof Advance | null
][];
/**
 * What the level adds to a Barracks' upkeep: 1 from Prince and 2 on Emperor, for a person's Barracks only. v474.05 charges
 *  upkeep only to the human, and adds these to the Barracks' (civd `CITYMGT.C` ~1867–1880, civ-clone/web-renderer#174):
 *
 *      if (item_b == 1) {
 *          if (cur_tier >= 2)
 *              money[selected_owner]--;
 *          if (cur_tier >= 4)
 *              money[selected_owner]--;
 *
 *  With no level set, a game plays at King (`levelOf`), so a person's Barracks cost 1 more.
 */
export declare const barracksLevelUpkeep: (
  level: number,
  human: boolean
) => number;
/** What the level-dependent upkeep reads: the game's level, and its clients to tell a person from a computer player. */
export interface UpkeepLevelDependencies {
  clientRegistry: ClientRegistry;
  gameDifficultyRegistry: GameDifficultyRegistry;
  ruleRegistry?: RuleRegistry;
}
export declare const upkeep: (
  CityImprovementType: typeof CityImprovement,
  player: Player,
  playerResearchRegistry?: PlayerResearchRegistry,
  levelDependencies?: UpkeepLevelDependencies
) => number;
export declare const getRules: (
  cityImprovementRegistry?: CityImprovementRegistry,
  playerResearchRegistry?: PlayerResearchRegistry,
  gameDifficultyRegistry?: GameDifficultyRegistry,
  clientRegistry?: ClientRegistry,
  ruleRegistry?: RuleRegistry
) => Cost[];
export default getRules;
