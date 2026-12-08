import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import Effect from '@civ-clone/core-rule/Effect';
import { PERSON_PAYS_UPKEEP_RULE } from '../../RuleIds';
import PaysUpkeep from '../PaysUpkeep';
import Player from '@civ-clone/core-player/Player';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';

// As v474.05, only the human is charged for improvements (civd `CITYMGT.C` `city_process()`,
//  civ-clone/web-renderer#1670): the loop that takes each one's maintenance, and sells what can't be paid for, sits
//  with the pollution roll inside
//
//      if (selected_owner == civnow) {
//
//  and nothing else in the game charges it, so a computer player's improvements cost it nothing.
export const getRules = (
  clientRegistry: ClientRegistry = clientRegistryInstance
): PaysUpkeep[] => [
  new PaysUpkeep(
    PERSON_PAYS_UPKEEP_RULE,
    new Effect((player: Player): boolean => isHuman(player, clientRegistry))
  ),
];

export default getRules;
