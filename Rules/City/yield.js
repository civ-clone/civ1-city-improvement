"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.COURTHOUSE_PRIORITY = exports.COURTHOUSE_RULE = void 0;
const CityImprovementRegistry_1 = require("@civ-clone/core-city-improvement/CityImprovementRegistry");
const RuleIds_1 = require("../../RuleIds");
Object.defineProperty(exports, "COURTHOUSE_RULE", { enumerable: true, get: function () { return RuleIds_1.COURTHOUSE_RULE; } });
const Yields_1 = require("../../Yields");
const CityImprovements_1 = require("../../CityImprovements");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
// After civ1-city's corruption (`High`) and before the trade is split into luxuries, taxes and science (civ1-trade-rate's
//  rule, `Normal`).
exports.COURTHOUSE_PRIORITY = 1500;
/**
 * A Courthouse halves its city's corruption, rounding what's left down, before the trade is split, so the trade it
 *  saves goes into luxuries, taxes and science (v474.05 `CITYMGT.C` ~860, `city_leak /= 2;` before the split,
 *  civ-clone/web-renderer#1278). As a `YieldModifier` it ran after the split, and the saved trade went nowhere.
 */
const getRules = (cityImprovementRegistry = CityImprovementRegistry_1.instance) => [
    new Yield_1.default(RuleIds_1.COURTHOUSE_RULE, new Priority_1.default(exports.COURTHOUSE_PRIORITY), new Criterion_1.default((city) => cityImprovementRegistry
        .getByCity(city)
        .some((improvement) => improvement instanceof CityImprovements_1.Courthouse)), 
    // `Corruption` is a negative yield: half the (negative) total, rounded down, given back.
    new Effect_1.default((city, yields) => new Yields_1.Corruption(Math.floor((0, reduceYields_1.reduceYield)(yields, Yields_1.Corruption) * 0.5), CityImprovements_1.Courthouse.name)), new Description_1.default({
        type: 'yield_percent',
        subject: CityImprovements_1.Courthouse,
        yield: Yields_1.Corruption,
        value: -0.5,
        of: 'total',
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map