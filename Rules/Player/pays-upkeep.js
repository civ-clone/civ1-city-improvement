"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const RuleIds_1 = require("../../RuleIds");
const PaysUpkeep_1 = require("../PaysUpkeep");
const isHuman_1 = require("@civ-clone/civ1-difficulty/isHuman");
// As v474.05, only the human is charged for improvements (civd `CITYMGT.C` `city_process()`,
//  civ-clone/web-renderer#1670): the loop that takes each one's maintenance, and sells what can't be paid for, sits
//  with the pollution roll inside
//
//      if (selected_owner == civnow) {
//
//  and nothing else in the game charges it, so a computer player's improvements cost it nothing.
const getRules = (clientRegistry = ClientRegistry_1.instance) => [
    new PaysUpkeep_1.default(RuleIds_1.PERSON_PAYS_UPKEEP_RULE, new Effect_1.default((player) => (0, isHuman_1.default)(player, clientRegistry))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=pays-upkeep.js.map