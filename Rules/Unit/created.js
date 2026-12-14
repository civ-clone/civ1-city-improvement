"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const CityImprovementRegistry_1 = require("@civ-clone/core-city-improvement/CityImprovementRegistry");
const UnitImprovementRegistry_1 = require("@civ-clone/core-unit-improvement/UnitImprovementRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const RuleIds_1 = require("../../RuleIds");
const CityImprovements_1 = require("../../CityImprovements");
const Created_1 = require("@civ-clone/core-unit/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const UnitImprovements_1 = require("@civ-clone/civ1-unit/UnitImprovements");
const promotions_1 = require("@civ-clone/core-unit-promotion/promotions");
const getRules = (cityImprovementRegistry = CityImprovementRegistry_1.instance, unitImprovementRegistry = UnitImprovementRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance) => [
    // A unit built in a city with Barracks is a veteran, granted as a promotion, so an add-on can give something else in
    //  its place (core-unit-promotion's `GrantPromotion`).
    new Created_1.default(RuleIds_1.BARRACKS_VETERAN_RULE, new Criterion_1.default((unit) => unit.city() !== null), new Criterion_1.default((unit) => cityImprovementRegistry
        .getByCity(unit.city())
        .some((cityImprovement) => cityImprovement instanceof CityImprovements_1.Barracks)), new Effect_1.default((unit) => {
        (0, promotions_1.grantPromotion)(unit, UnitImprovements_1.Veteran, 'building', { ruleRegistry, unitImprovementRegistry }, CityImprovements_1.Barracks);
    }), new Description_1.default({
        type: 'unit_improvement',
        subject: CityImprovements_1.Barracks,
        improvement: UnitImprovements_1.Veteran,
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=created.js.map