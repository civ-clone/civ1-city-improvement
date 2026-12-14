// The ids of this package's rules that another package is expected to name (civ-clone/web-renderer#954), as a rule
//  set that supersedes one does: imported, a rename breaks the other package's build rather than leaving both rules
//  running.

/** Whether a city may build a Hydro Plant where it stands: Mountains or a River among its eight neighbours. */
export const HYDRO_PLANT_SITE_RULE =
  'civ1-city-improvement:city/build/hydro-plant-site';

/** A city of the human's may pollute a square around it each turn, as v474.05: no other city does. */
export const POLLUTION_RULE =
  'civ1-city-improvement:city/process-yield/pollution';

/** A city of the human's in civil disorder may have its Nuclear Plant melt down, as v474.05: no other city does. */
export const MELTDOWN_RULE =
  'civ1-city-improvement:city/process-yield/meltdown';

/**
 * Only the human is charged upkeep for city improvements, as v474.05: a computer player's cost it nothing. A
 * `PaysUpkeep` rule, and with none in force everyone is charged (`lib/paysUpkeep`), so don't supersede it without
 * putting another in its place.
 */
export const PERSON_PAYS_UPKEEP_RULE =
  'civ1-city-improvement:player/pays-upkeep/person';

/** A Courthouse halves its city's corruption before the trade is split, as v474.05. */
export const COURTHOUSE_RULE = 'civ1-city-improvement:city/yield/courthouse';

/**
 * A unit built in a city with Barracks is a veteran, granted through core-unit-promotion's `grantPromotion` (cause
 *  `building`, source `Barracks`).
 */
export const BARRACKS_VETERAN_RULE =
  'civ1-city-improvement:unit/created/veteran/Barracks';
