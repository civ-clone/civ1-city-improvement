import {
  Aqueduct,
  Bank,
  Barracks,
  Cathedral,
  CityWalls,
  Colosseum,
  Courthouse,
  Factory,
  Granary,
  HydroPlant,
  Library,
  ManufacturingPlant,
  Marketplace,
  MassTransit,
  NuclearPlant,
  Palace,
  PowerPlant,
  RecyclingCenter,
  SdiDefence,
  Temple,
  University,
} from './CityImprovements';

/**
 * Civilization's 21 city improvements, in its improvement table's order (civd `GAME.C` `improvements`, `ECONOMY.C`
 * `find_slot`'s menu). A city's build list keeps this order.
 */
export const buildItems = [
  Palace,
  Barracks,
  Granary,
  Temple,
  Marketplace,
  Library,
  Courthouse,
  CityWalls,
  Aqueduct,
  Bank,
  Cathedral,
  University,
  MassTransit,
  Colosseum,
  Factory,
  ManufacturingPlant,
  SdiDefence,
  RecyclingCenter,
  PowerPlant,
  HydroPlant,
  NuclearPlant,
];

export default buildItems;
