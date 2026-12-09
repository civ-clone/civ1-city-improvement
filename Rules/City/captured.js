"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.ALWAYS_LOST = exports.BUILDING_BITS = exports.CAPTURED_LOSSES_RULE = void 0;
const CityImprovements_1 = require("../../CityImprovements");
const CityImprovementRegistry_1 = require("@civ-clone/core-city-improvement/CityImprovementRegistry");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const core_random_1 = require("@civ-clone/core-random");
const capitalChanged_1 = require("@civ-clone/base-city-improvement-rules/lib/capitalChanged");
const revolt_1 = require("@civ-clone/civ1-unit/lib/revolt");
exports.CAPTURED_LOSSES_RULE = 'civ1-city-improvement:city/captured/lose-improvements';
/**
 * Civ1's improvements in v474.05's order, each at its bit of a city's `buildings` (civd `GAME.C` `improvements[]`, the
 *  first at bit 0), as `capunit` masks them.
 */
exports.BUILDING_BITS = [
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
/** Lost on every capture: `~(HAS_PALACE | HAS_TEMPLE | HAS_COURTHOUSE | HAS_CATHEDRAL)`. */
exports.ALWAYS_LOST = [
    CityImprovements_1.Palace,
    CityImprovements_1.Temple,
    CityImprovements_1.Courthouse,
    CityImprovements_1.Cathedral,
];
/**
 * What a captured city loses of its improvements, as v474.05 (civd `CAPTURE.C` `capunit`, civ-clone/web-renderer#1004):
 *
 *      townbuf[b].buildings &= ~(HAS_PALACE | HAS_TEMPLE | HAS_COURTHOUSE | HAS_CATHEDRAL);
 *      if (c == 0)
 *          townbuf[b].buildings &= 0xaaaau >> rand_scaled(2);
 *
 * Every capture, incitement included, loses the Palace, a Temple, a Courthouse and a Cathedral. A conquest (`c == 0`)
 *  then keeps only every other improvement of the rest, by their bits: those on odd bits or those on even ones, 1 time
 *  in 2 each. The mask is 16 bits wide, so a conquest loses every improvement from SDI Defence on. Wonders aren't in
 *  `buildings`, so are kept, as is anything not of Civ1's.
 */
const getRules = (cityImprovementRegistry = CityImprovementRegistry_1.instance, randomNumberGenerator = core_random_1.instance) => [
    new Captured_1.default(exports.CAPTURED_LOSSES_RULE, new Effect_1.default((capturedCity, capturingPlayer, player, cause) => {
        const conquered = !(0, revolt_1.isRevolt)(cause), 
        // 0 keeps the odd bits (`0xaaaa`), 1 the even ones (`0x5555`).
        shift = conquered ? Math.floor(randomNumberGenerator() * 2) : 0, bitOf = (improvement) => exports.BUILDING_BITS.findIndex((Type) => improvement.constructor === Type), kept = (bit) => bit < 16 && ((0xaaaa >> shift) & (1 << bit)) !== 0;
        // Its Palace is the old owner's capital, told once core-city says whose loss it was
        //  (base-city-improvement-rules' `capitalChanged`).
        (0, capitalChanged_1.whileCapturing)(capturedCity, () => cityImprovementRegistry
            .getByCity(capturedCity)
            .forEach((improvement) => {
            const bit = bitOf(improvement);
            if (bit === -1) {
                return;
            }
            if (exports.ALWAYS_LOST.some((Type) => improvement.constructor === Type) ||
                (conquered && !kept(bit))) {
                improvement.destroy();
            }
        }));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=captured.js.map