import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';

// Whether a player is charged its cities' improvements' upkeep (`lib/paysUpkeep`): any rule that says yes is enough.
//  With none registered, every player is.
export class PaysUpkeep extends Rule<[Player], boolean> {}

export default PaysUpkeep;
