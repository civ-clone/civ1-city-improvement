"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paysUpkeep = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const PaysUpkeep_1 = require("../Rules/PaysUpkeep");
/**
 * Whether `player` is charged upkeep for its cities' improvements: some `PaysUpkeep` rule says so. Where no such rule
 *  is in force, every player is, as before there were any: a rule set that takes a rule's place has to put another in
 *  it, or switching the last one off charges everyone.
 */
const paysUpkeep = (player, ruleRegistry = RuleRegistry_1.instance) => {
    // Only the rules switched on, which is what `get` gives (core-rule 0.1.11): asked for every improvement a city has,
    //  each time its yields are worked out, so nothing is built here.
    const rules = ruleRegistry.get(PaysUpkeep_1.default);
    return (rules.length === 0 ||
        rules.some((rule) => rule.validate(player) && rule.process(player) === true));
};
exports.paysUpkeep = paysUpkeep;
exports.default = exports.paysUpkeep;
//# sourceMappingURL=paysUpkeep.js.map