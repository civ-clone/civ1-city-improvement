"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildItems = void 0;
const CityImprovements_1 = require("./CityImprovements");
/**
 * Civilization's 21 city improvements, in its improvement table's order (civd `GAME.C` `improvements`, `ECONOMY.C`
 * `find_slot`'s menu). A city's build list keeps this order.
 */
exports.buildItems = [
    CityImprovements_1.Palace,
    CityImprovements_1.Barracks,
    CityImprovements_1.Granary,
    CityImprovements_1.Temple,
    CityImprovements_1.Marketplace,
    CityImprovements_1.Library,
    CityImprovements_1.Courthouse,
    CityImprovements_1.CityWalls,
    CityImprovements_1.Aqueduct,
    CityImprovements_1.Bank,
    CityImprovements_1.Cathedral,
    CityImprovements_1.University,
    CityImprovements_1.MassTransit,
    CityImprovements_1.Colosseum,
    CityImprovements_1.Factory,
    CityImprovements_1.ManufacturingPlant,
    CityImprovements_1.SdiDefence,
    CityImprovements_1.RecyclingCenter,
    CityImprovements_1.PowerPlant,
    CityImprovements_1.HydroPlant,
    CityImprovements_1.NuclearPlant,
];
exports.default = exports.buildItems;
//# sourceMappingURL=buildOrder.js.map