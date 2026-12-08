"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.upkeep = exports.barracksLevelUpkeep = exports.barracksMaintenance = exports.maintenance = void 0;
const CityImprovements_1 = require("../../CityImprovements");
const Advances_1 = require("@civ-clone/civ1-science/Advances");
const CityImprovementRegistry_1 = require("@civ-clone/core-city-improvement/CityImprovementRegistry");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const Difficulties_1 = require("@civ-clone/civ1-difficulty/Difficulties");
const GameDifficultyRegistry_1 = require("@civ-clone/core-difficulty/GameDifficultyRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const isHuman_1 = require("@civ-clone/civ1-difficulty/isHuman");
const paysUpkeep_1 = require("../../lib/paysUpkeep");
const level_1 = require("@civ-clone/civ1-difficulty/level");
const Yields_1 = require("../../Yields");
const Cost_1 = require("@civ-clone/core-city/Rules/Cost");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
// The gold each improvement costs its city every turn.
exports.maintenance = [
    [CityImprovements_1.Aqueduct, Yields_1.CityImprovementMaintenanceGold, 2],
    [CityImprovements_1.Bank, Yields_1.CityImprovementMaintenanceGold, 3],
    [CityImprovements_1.Cathedral, Yields_1.CityImprovementMaintenanceGold, 3],
    [CityImprovements_1.CityWalls, Yields_1.CityImprovementMaintenanceGold, 2],
    [CityImprovements_1.Colosseum, Yields_1.CityImprovementMaintenanceGold, 4],
    [CityImprovements_1.Courthouse, Yields_1.CityImprovementMaintenanceGold, 1],
    [CityImprovements_1.Factory, Yields_1.CityImprovementMaintenanceGold, 4],
    [CityImprovements_1.Granary, Yields_1.CityImprovementMaintenanceGold, 1],
    [CityImprovements_1.HydroPlant, Yields_1.CityImprovementMaintenanceGold, 4],
    [CityImprovements_1.Library, Yields_1.CityImprovementMaintenanceGold, 1],
    [CityImprovements_1.ManufacturingPlant, Yields_1.CityImprovementMaintenanceGold, 6],
    [CityImprovements_1.Marketplace, Yields_1.CityImprovementMaintenanceGold, 1],
    [CityImprovements_1.MassTransit, Yields_1.CityImprovementMaintenanceGold, 4],
    [CityImprovements_1.NuclearPlant, Yields_1.CityImprovementMaintenanceGold, 2],
    [CityImprovements_1.Palace, Yields_1.CityImprovementMaintenanceGold, 0],
    [CityImprovements_1.PowerPlant, Yields_1.CityImprovementMaintenanceGold, 4],
    [CityImprovements_1.RecyclingCenter, Yields_1.CityImprovementMaintenanceGold, 2],
    [CityImprovements_1.SdiDefence, Yields_1.CityImprovementMaintenanceGold, 4],
    [CityImprovements_1.Temple, Yields_1.CityImprovementMaintenanceGold, 1],
    [CityImprovements_1.University, Yields_1.CityImprovementMaintenanceGold, 3],
];
// Barracks cost more to keep as the advances that make them obsolete arrive: the cost, from and until which advance.
exports.barracksMaintenance = [
    [CityImprovements_1.Barracks, Yields_1.CityImprovementMaintenanceGold, 0, null, Advances_1.Gunpowder],
    [CityImprovements_1.Barracks, Yields_1.CityImprovementMaintenanceGold, 1, Advances_1.Gunpowder, Advances_1.Combustion],
    [CityImprovements_1.Barracks, Yields_1.CityImprovementMaintenanceGold, 2, Advances_1.Combustion, null],
];
/**
 * What the level adds to a Barracks' upkeep: 1 from Prince and 2 on Emperor, for a person's Barracks only. v474.05 charges
 *  upkeep only to the human, and adds these to the Barracks' (civd `CITYMGT.C` ~1867–1880, civ-clone/web-renderer#174):
 *
 *      if (item_b == 1) {
 *          if (cur_tier >= 2)
 *              money[selected_owner]--;
 *          if (cur_tier >= 4)
 *              money[selected_owner]--;
 *
 *  With no level set, a game plays at King (`levelOf`), so a person's Barracks cost 1 more.
 */
const barracksLevelUpkeep = (level, human) => human ? (level >= 2 ? 1 : 0) + (level >= 4 ? 1 : 0) : 0;
exports.barracksLevelUpkeep = barracksLevelUpkeep;
// What `CityImprovementType` would cost `player` to keep each turn, as the rules below would charge it. Without
//  `levelDependencies`, the Barracks' level part (`barracksLevelUpkeep`) is left out; with its `ruleRegistry`, a
//  player that isn't charged upkeep (`PaysUpkeep`) is told 0.
const upkeep = (CityImprovementType, player, playerResearchRegistry = PlayerResearchRegistry_1.instance, levelDependencies) => {
    var _a;
    if ((levelDependencies === null || levelDependencies === void 0 ? void 0 : levelDependencies.ruleRegistry) !== undefined &&
        !(0, paysUpkeep_1.default)(player, levelDependencies.ruleRegistry)) {
        return 0;
    }
    const research = playerResearchRegistry.getByPlayer(player), [barracks] = exports.barracksMaintenance.filter(([Type, , , RequiredAdvance, ObsoletingAdvance]) => Type === CityImprovementType &&
        (RequiredAdvance === null || research.completed(RequiredAdvance)) &&
        (ObsoletingAdvance === null || !research.completed(ObsoletingAdvance))), [entry] = exports.maintenance.filter(([Type]) => Type === CityImprovementType);
    if (barracks !== undefined) {
        return (barracks[2] +
            (levelDependencies === undefined
                ? 0
                : (0, exports.barracksLevelUpkeep)((0, level_1.levelOf)(levelDependencies.gameDifficultyRegistry), (0, isHuman_1.default)(player, levelDependencies.clientRegistry))));
    }
    return (_a = entry === null || entry === void 0 ? void 0 : entry[2]) !== null && _a !== void 0 ? _a : 0;
};
exports.upkeep = upkeep;
/**
 * A Barracks' upkeep lines, one for each stage of `barracksMaintenance` at each band of levels: below Prince, from
 *  Prince to King, and on Emperor.
 */
const barracksUpkeepLines = (cost, RequiredAdvance, ObsoletingAdvance) => [
    [0, undefined, Difficulties_1.Prince],
    [2, Difficulties_1.Prince, Difficulties_1.Emperor],
    [4, Difficulties_1.Emperor, undefined],
].map(([level, AtLeast, Below]) => ({
    type: 'upkeep',
    subject: CityImprovements_1.Barracks,
    yield: Yields_1.CityImprovementMaintenanceGold,
    value: cost + (0, exports.barracksLevelUpkeep)(level, true),
    from: RequiredAdvance,
    until: ObsoletingAdvance,
    atLeast: AtLeast,
    below: Below,
}));
const getRules = (cityImprovementRegistry = CityImprovementRegistry_1.instance, playerResearchRegistry = PlayerResearchRegistry_1.instance, gameDifficultyRegistry = GameDifficultyRegistry_1.instance, clientRegistry = ClientRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance) => [
    ...exports.maintenance.map(([CityImprovementType, YieldType, cost]) => new Cost_1.default(new Criterion_1.default((city) => cityImprovementRegistry
        .getByCity(city)
        .some((cityImprovement) => cityImprovement instanceof CityImprovementType)), 
    // Only a player that is charged upkeep (`PaysUpkeep`): as v474.05, a computer player's improvements cost it
    //  nothing (civ-clone/web-renderer#1670).
    new Criterion_1.default((city) => (0, paysUpkeep_1.default)(city.player(), ruleRegistry)), new Effect_1.default((city) => {
        const [cityImprovement] = cityImprovementRegistry
            .getByCity(city)
            .filter((cityImprovement) => cityImprovement instanceof CityImprovementType);
        return new YieldType(cost, cityImprovement);
    }), new Description_1.default({
        type: 'upkeep',
        subject: CityImprovementType,
        yield: YieldType,
        value: cost,
    }))),
    ...exports.barracksMaintenance.map(([CityImprovementType, YieldType, cost, RequiredAdvance, ObsoletingAdvance,]) => new Cost_1.default(new Criterion_1.default((city) => cityImprovementRegistry
        .getByCity(city)
        .some((cityImprovement) => cityImprovement instanceof CityImprovementType)), 
    // Only a player that is charged upkeep (`PaysUpkeep`): as v474.05, a computer player's improvements cost it
    //  nothing (civ-clone/web-renderer#1670).
    new Criterion_1.default((city) => (0, paysUpkeep_1.default)(city.player(), ruleRegistry)), new Criterion_1.default((city) => RequiredAdvance === null ||
        playerResearchRegistry
            .getByPlayer(city.player())
            .completed(RequiredAdvance)), new Criterion_1.default((city) => ObsoletingAdvance === null ||
        !playerResearchRegistry
            .getByPlayer(city.player())
            .completed(ObsoletingAdvance)), new Effect_1.default((city) => {
        const [cityImprovement] = cityImprovementRegistry
            .getByCity(city)
            .filter((cityImprovement) => cityImprovement instanceof CityImprovementType);
        return new YieldType(cost +
            (0, exports.barracksLevelUpkeep)((0, level_1.levelOf)(gameDifficultyRegistry), (0, isHuman_1.default)(city.player(), clientRegistry)), cityImprovement);
    }), new Description_1.default(...barracksUpkeepLines(cost, RequiredAdvance, ObsoletingAdvance)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=cost.js.map