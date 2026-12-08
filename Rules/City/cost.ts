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
} from '../../CityImprovements';
import { Combustion, Gunpowder } from '@civ-clone/civ1-science/Advances';
import {
  CityImprovementRegistry,
  instance as cityImprovementRegistryInstance,
} from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import { Emperor, Prince } from '@civ-clone/civ1-difficulty/Difficulties';
import {
  GameDifficultyRegistry,
  instance as gameDifficultyRegistryInstance,
} from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import Advance from '@civ-clone/core-science/Advance';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';
import paysUpkeep from '../../lib/paysUpkeep';
import { levelOf } from '@civ-clone/civ1-difficulty/level';
import Player from '@civ-clone/core-player/Player';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { CityImprovementMaintenanceGold } from '../../Yields';
import Cost from '@civ-clone/core-city/Rules/Cost';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import Yield from '@civ-clone/core-yield/Yield';

// The gold each improvement costs its city every turn.
export const maintenance = [
  [Aqueduct, CityImprovementMaintenanceGold, 2],
  [Bank, CityImprovementMaintenanceGold, 3],
  [Cathedral, CityImprovementMaintenanceGold, 3],
  [CityWalls, CityImprovementMaintenanceGold, 2],
  [Colosseum, CityImprovementMaintenanceGold, 4],
  [Courthouse, CityImprovementMaintenanceGold, 1],
  [Factory, CityImprovementMaintenanceGold, 4],
  [Granary, CityImprovementMaintenanceGold, 1],
  [HydroPlant, CityImprovementMaintenanceGold, 4],
  [Library, CityImprovementMaintenanceGold, 1],
  [ManufacturingPlant, CityImprovementMaintenanceGold, 6],
  [Marketplace, CityImprovementMaintenanceGold, 1],
  [MassTransit, CityImprovementMaintenanceGold, 4],
  [NuclearPlant, CityImprovementMaintenanceGold, 2],
  [Palace, CityImprovementMaintenanceGold, 0],
  [PowerPlant, CityImprovementMaintenanceGold, 4],
  [RecyclingCenter, CityImprovementMaintenanceGold, 2],
  [SdiDefence, CityImprovementMaintenanceGold, 4],
  [Temple, CityImprovementMaintenanceGold, 1],
  [University, CityImprovementMaintenanceGold, 3],
] as [typeof CityImprovement, typeof CityImprovementMaintenanceGold, number][];

// Barracks cost more to keep as the advances that make them obsolete arrive: the cost, from and until which advance.
export const barracksMaintenance = [
  [Barracks, CityImprovementMaintenanceGold, 0, null, Gunpowder],
  [Barracks, CityImprovementMaintenanceGold, 1, Gunpowder, Combustion],
  [Barracks, CityImprovementMaintenanceGold, 2, Combustion, null],
] as [
  typeof CityImprovement,
  typeof CityImprovementMaintenanceGold,
  number,
  typeof Advance | null,
  typeof Advance | null
][];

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
export const barracksLevelUpkeep = (level: number, human: boolean): number =>
  human ? (level >= 2 ? 1 : 0) + (level >= 4 ? 1 : 0) : 0;

/** What the level-dependent upkeep reads: the game's level, and its clients to tell a person from a computer player. */
export interface UpkeepLevelDependencies {
  clientRegistry: ClientRegistry;
  gameDifficultyRegistry: GameDifficultyRegistry;
  ruleRegistry?: RuleRegistry;
}

// What `CityImprovementType` would cost `player` to keep each turn, as the rules below would charge it. Without
//  `levelDependencies`, the Barracks' level part (`barracksLevelUpkeep`) is left out; with its `ruleRegistry`, a
//  player that isn't charged upkeep (`PaysUpkeep`) is told 0.
export const upkeep = (
  CityImprovementType: typeof CityImprovement,
  player: Player,
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  levelDependencies?: UpkeepLevelDependencies
): number => {
  if (
    levelDependencies?.ruleRegistry !== undefined &&
    !paysUpkeep(player, levelDependencies.ruleRegistry)
  ) {
    return 0;
  }

  const research = playerResearchRegistry.getByPlayer(player),
    [barracks] = barracksMaintenance.filter(
      ([Type, , , RequiredAdvance, ObsoletingAdvance]): boolean =>
        Type === CityImprovementType &&
        (RequiredAdvance === null || research.completed(RequiredAdvance)) &&
        (ObsoletingAdvance === null || !research.completed(ObsoletingAdvance))
    ),
    [entry] = maintenance.filter(
      ([Type]): boolean => Type === CityImprovementType
    );

  if (barracks !== undefined) {
    return (
      barracks[2] +
      (levelDependencies === undefined
        ? 0
        : barracksLevelUpkeep(
            levelOf(levelDependencies.gameDifficultyRegistry),
            isHuman(player, levelDependencies.clientRegistry)
          ))
    );
  }

  return entry?.[2] ?? 0;
};

/**
 * A Barracks' upkeep lines, one for each stage of `barracksMaintenance` at each band of levels: below Prince, from
 *  Prince to King, and on Emperor.
 */
const barracksUpkeepLines = (
  cost: number,
  RequiredAdvance: typeof Advance | null,
  ObsoletingAdvance: typeof Advance | null
) =>
  (
    [
      [0, undefined, Prince],
      [2, Prince, Emperor],
      [4, Emperor, undefined],
    ] as const
  ).map(([level, AtLeast, Below]) => ({
    type: 'upkeep',
    subject: Barracks,
    yield: CityImprovementMaintenanceGold,
    value: cost + barracksLevelUpkeep(level, true),
    from: RequiredAdvance,
    until: ObsoletingAdvance,
    atLeast: AtLeast,
    below: Below,
  }));

export const getRules: (
  cityImprovementRegistry?: CityImprovementRegistry,
  playerResearchRegistry?: PlayerResearchRegistry,
  gameDifficultyRegistry?: GameDifficultyRegistry,
  clientRegistry?: ClientRegistry,
  ruleRegistry?: RuleRegistry
) => Cost[] = (
  cityImprovementRegistry: CityImprovementRegistry = cityImprovementRegistryInstance,
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  gameDifficultyRegistry: GameDifficultyRegistry = gameDifficultyRegistryInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): Cost[] => [
  ...maintenance.map(
    ([CityImprovementType, YieldType, cost]): Cost =>
      new Cost(
        new Criterion((city: City): boolean =>
          cityImprovementRegistry
            .getByCity(city)
            .some(
              (cityImprovement: CityImprovement): boolean =>
                cityImprovement instanceof CityImprovementType
            )
        ),
        // Only a player that is charged upkeep (`PaysUpkeep`): as v474.05, a computer player's improvements cost it
        //  nothing (civ-clone/web-renderer#1670).
        new Criterion((city: City): boolean =>
          paysUpkeep(city.player(), ruleRegistry)
        ),
        new Effect((city: City): Yield => {
          const [cityImprovement] = cityImprovementRegistry
            .getByCity(city)
            .filter(
              (cityImprovement) =>
                cityImprovement instanceof CityImprovementType
            );

          return new YieldType(cost, cityImprovement) as Yield;
        }),
        new Description({
          type: 'upkeep',
          subject: CityImprovementType,
          yield: YieldType,
          value: cost,
        })
      )
  ),

  ...barracksMaintenance.map(
    ([
      CityImprovementType,
      YieldType,
      cost,
      RequiredAdvance,
      ObsoletingAdvance,
    ]): Cost =>
      new Cost(
        new Criterion((city: City): boolean =>
          cityImprovementRegistry
            .getByCity(city)
            .some(
              (cityImprovement: CityImprovement): boolean =>
                cityImprovement instanceof CityImprovementType
            )
        ),
        // Only a player that is charged upkeep (`PaysUpkeep`): as v474.05, a computer player's improvements cost it
        //  nothing (civ-clone/web-renderer#1670).
        new Criterion((city: City): boolean =>
          paysUpkeep(city.player(), ruleRegistry)
        ),
        new Criterion(
          (city: City): boolean =>
            RequiredAdvance === null ||
            playerResearchRegistry
              .getByPlayer(city.player())
              .completed(RequiredAdvance)
        ),
        new Criterion(
          (city: City): boolean =>
            ObsoletingAdvance === null ||
            !playerResearchRegistry
              .getByPlayer(city.player())
              .completed(ObsoletingAdvance)
        ),
        new Effect((city: City): Yield => {
          const [cityImprovement] = cityImprovementRegistry
            .getByCity(city)
            .filter(
              (cityImprovement) =>
                cityImprovement instanceof CityImprovementType
            );

          return new YieldType(
            cost +
              barracksLevelUpkeep(
                levelOf(gameDifficultyRegistry),
                isHuman(city.player(), clientRegistry)
              ),
            cityImprovement
          ) as Yield;
        }),
        new Description(
          ...barracksUpkeepLines(cost, RequiredAdvance, ObsoletingAdvance)
        )
      )
  ),
];

export default getRules;
