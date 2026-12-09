"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const CityImprovementRegistry_1 = require("@civ-clone/core-city-improvement/CityImprovementRegistry");
const Engine_1 = require("@civ-clone/core-engine/Engine");
const Created_1 = require("@civ-clone/core-city-improvement/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const CityImprovements_1 = require("../../CityImprovements");
const capitalChanged_1 = require("@civ-clone/base-city-improvement-rules/lib/capitalChanged");
const getRules = (cityImprovementRegistry = CityImprovementRegistry_1.instance, engine = Engine_1.instance) => [
    new Created_1.default(new Effect_1.default((cityImprovement) => cityImprovementRegistry.register(cityImprovement))),
    // Building a Palace moves the capital: the player's old Palace is removed, and the move is told once, from the old
    //  capital to the new (civ-clone/web-renderer#460), or from none for a first Palace.
    new Created_1.default(new Criterion_1.default((cityImprovement) => cityImprovement instanceof CityImprovements_1.Palace), new Effect_1.default((palace, city) => {
        var _a, _b;
        const oldPalaces = cityImprovementRegistry.filter((cityImprovement) => cityImprovement instanceof CityImprovements_1.Palace &&
            cityImprovement !== palace &&
            !cityImprovement.destroyed() &&
            cityImprovement.city().player() === city.player());
        oldPalaces.forEach(capitalChanged_1.replaceCapital);
        engine.emit('palace:changed', city.player(), (_b = (_a = oldPalaces[0]) === null || _a === void 0 ? void 0 : _a.city()) !== null && _b !== void 0 ? _b : null, city);
    })),
    new Created_1.default(new Effect_1.default((cityImprovement, city) => {
        engine.emit('city-improvement:created', cityImprovement, city);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=created.js.map