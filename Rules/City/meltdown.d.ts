import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { MeltdownDependencies } from '../../lib/meltdown';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
export interface MeltdownRuleDependencies extends MeltdownDependencies {
  clientRegistry?: ClientRegistry;
  playerResearchRegistry?: PlayerResearchRegistry;
}
export declare const MELTDOWN_PRIORITY = 3500;
export declare const getRules: (
  dependencies?: MeltdownRuleDependencies
) => ProcessYield[];
export default getRules;
