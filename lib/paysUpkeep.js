"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paysUpkeep = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const PaysUpkeep_1 = require("../Rules/PaysUpkeep");
/**
 * Whether `player` is charged upkeep for its cities' improvements: some `PaysUpkeep` rule says so. Where no such rule
 *  is in force, every player is, as before there were any.
 */
const paysUpkeep = (player, ruleRegistry = RuleRegistry_1.instance) => {
    const rules = ruleRegistry
        .get(PaysUpkeep_1.default)
        .filter((rule) => rule.enabled());
    return (rules.length === 0 ||
        rules.some((rule) => rule.validate(player) && rule.process(player)));
};
exports.paysUpkeep = paysUpkeep;
exports.default = exports.paysUpkeep;
//# sourceMappingURL=paysUpkeep.js.map