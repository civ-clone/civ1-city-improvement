import {
  Chieftain,
  Emperor,
  King,
  Prince,
  Warlord,
} from '@civ-clone/civ1-difficulty/Difficulties';
import { Combustion, Gunpowder } from '@civ-clone/civ1-science/Advances';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Advance from '@civ-clone/core-science/Advance';
import { Barracks } from '../CityImprovements';
import { CityImprovementMaintenanceGold } from '../Yields';
import Client from '@civ-clone/core-client/Client';
import ClientRegistry from '@civ-clone/core-client/ClientRegistry';
import CityImprovementRegistry from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import Difficulty from '@civ-clone/core-difficulty/Difficulty';
import GameDifficultyRegistry from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import PlayerResearchRegistry from '@civ-clone/core-science/PlayerResearchRegistry';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import cityCost, { barracksLevelUpkeep, upkeep } from '../Rules/City/cost';
import { expect } from 'chai';
import setUpCity from '@civ-clone/civ1-city/tests/lib/setUpCity';

// civd `CITYMGT.C` ~1867–1880 (civ-clone/web-renderer#174): a person's Barracks cost 1 more from Prince and 2 more on
//  Emperor, on top of what Gunpowder and Combustion add. A computer player pays only those.
describe('city:cost Barracks by level', (): void => {
  const levels: [typeof Difficulty, number][] = [
      [Chieftain, 0],
      [Warlord, 0],
      [Prince, 1],
      [King, 1],
      [Emperor, 2],
    ],
    stages: [number, (typeof Advance)[]][] = [
      [0, []],
      [1, [Gunpowder]],
      [2, [Gunpowder, Combustion]],
    ];

  const upkeepOf = async (
    Level: typeof Difficulty,
    human: boolean,
    advances: (typeof Advance)[]
  ): Promise<[number, number]> => {
    const ruleRegistry = new RuleRegistry(),
      cityImprovementRegistry = new CityImprovementRegistry(),
      playerResearchRegistry = new PlayerResearchRegistry(),
      gameDifficultyRegistry = new GameDifficultyRegistry(),
      clientRegistry = new ClientRegistry();

    gameDifficultyRegistry.set(Level);

    ruleRegistry.register(
      ...cityCost(
        cityImprovementRegistry,
        playerResearchRegistry,
        gameDifficultyRegistry,
        clientRegistry,
        ruleRegistry
      )
    );

    const city = await setUpCity({ ruleRegistry }),
      playerResearch = new PlayerResearch(city.player());

    playerResearchRegistry.register(playerResearch);
    advances.forEach((AdvanceType) => playerResearch.addAdvance(AdvanceType));
    clientRegistry.register(
      human ? new Client(city.player()) : new AIClient(city.player())
    );
    cityImprovementRegistry.register(new Barracks(city, ruleRegistry));

    const charged = city
      .yields()
      .filter(
        (cityYield) => cityYield instanceof CityImprovementMaintenanceGold
      )
      .reduce((total, cityYield) => total - cityYield.value(), 0);

    return [
      charged,
      upkeep(Barracks, city.player(), playerResearchRegistry, {
        clientRegistry,
        gameDifficultyRegistry,
      }),
    ];
  };

  levels.forEach(([Level, extra]): void =>
    stages.forEach(([base, advances]): void => {
      const label = advances.length
        ? ` with ${advances.map((AdvanceType) => AdvanceType.name).join(', ')}`
        : '';

      it(`charges a person ${base + extra} for Barracks on ${
        Level.name
      }${label}`, async (): Promise<void> => {
        expect(await upkeepOf(Level, true, advances)).to.deep.equal([
          base + extra,
          base + extra,
        ]);
      });

      it(`charges a computer player ${base} for Barracks on ${Level.name}${label}`, async (): Promise<void> => {
        expect(await upkeepOf(Level, false, advances)).to.deep.equal([
          base,
          base,
        ]);
      });
    })
  );

  it('adds nothing for the level when `upkeep` is asked without it', async (): Promise<void> => {
    const playerResearchRegistry = new PlayerResearchRegistry(),
      gameDifficultyRegistry = new GameDifficultyRegistry(),
      clientRegistry = new ClientRegistry(),
      city = await setUpCity({ ruleRegistry: new RuleRegistry() });

    gameDifficultyRegistry.set(Emperor);
    clientRegistry.register(new Client(city.player()));
    playerResearchRegistry.register(new PlayerResearch(city.player()));

    expect(upkeep(Barracks, city.player(), playerResearchRegistry)).to.equal(0);
    expect(
      upkeep(Barracks, city.player(), playerResearchRegistry, {
        clientRegistry,
        gameDifficultyRegistry,
      })
    ).to.equal(2);
  });

  it('gives the level part only to a person, from Prince', (): void => {
    expect(barracksLevelUpkeep(4, false)).to.equal(0);
    expect(barracksLevelUpkeep(1, true)).to.equal(0);
    expect(barracksLevelUpkeep(2, true)).to.equal(1);
    expect(barracksLevelUpkeep(3, true)).to.equal(1);
    expect(barracksLevelUpkeep(4, true)).to.equal(2);
  });

  it('says the upkeep at each band of levels', (): void => {
    const lines = cityCost(
      new CityImprovementRegistry(),
      new PlayerResearchRegistry(),
      new GameDifficultyRegistry(),
      new ClientRegistry()
    )
      .flatMap((rule) => rule.descriptions?.() ?? [])
      .filter((line: any) => line.subject === Barracks)
      .map((line: any) => [
        line.value,
        line.from?.name ?? null,
        line.atLeast?.name ?? null,
        line.below?.name ?? null,
      ]);

    expect(lines).to.deep.equal([
      [0, null, null, 'Prince'],
      [1, null, 'Prince', 'Emperor'],
      [2, null, 'Emperor', null],
      [1, 'Gunpowder', null, 'Prince'],
      [2, 'Gunpowder', 'Prince', 'Emperor'],
      [3, 'Gunpowder', 'Emperor', null],
      [2, 'Combustion', null, 'Prince'],
      [3, 'Combustion', 'Prince', 'Emperor'],
      [4, 'Combustion', 'Emperor', null],
    ]);
  });
});
