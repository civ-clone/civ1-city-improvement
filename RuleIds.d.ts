/** Whether a city may build a Hydro Plant where it stands: Mountains or a River among its eight neighbours. */
export declare const HYDRO_PLANT_SITE_RULE =
  'civ1-city-improvement:city/build/hydro-plant-site';
/** A city of the human's may pollute a square around it each turn, as v474.05: no other city does. */
export declare const POLLUTION_RULE =
  'civ1-city-improvement:city/process-yield/pollution';
/** A city of the human's in civil disorder may have its Nuclear Plant melt down, as v474.05: no other city does. */
export declare const MELTDOWN_RULE =
  'civ1-city-improvement:city/process-yield/meltdown';
/**
 * Only the human is charged upkeep for city improvements, as v474.05: a computer player's cost it nothing. A
 * `PaysUpkeep` rule, and with none in force everyone is charged (`lib/paysUpkeep`), so don't supersede it without
 * putting another in its place.
 */
export declare const PERSON_PAYS_UPKEEP_RULE =
  'civ1-city-improvement:player/pays-upkeep/person';
/** A Courthouse halves its city's corruption before the trade is split, as v474.05. */
export declare const COURTHOUSE_RULE =
  'civ1-city-improvement:city/yield/courthouse';
/**
 * A unit built in a city with Barracks is a veteran, granted through core-unit-promotion's `grantPromotion` (cause
 *  `building`, source `Barracks`).
 */
export declare const BARRACKS_VETERAN_RULE =
  'civ1-city-improvement:unit/created/veteran/Barracks';
