import { Aqueduct, Granary } from '../CityImprovements';
import CityRegistry from '@civ-clone/core-city/CityRegistry';
import CityGrowthRegistry from '@civ-clone/core-city-growth/CityGrowthRegistry';
import CityImprovementRegistry from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import { expect } from 'chai';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import Effect from '@civ-clone/core-rule/Effect';
import Shrink from '@civ-clone/core-city-growth/Rules/Shrink';
import cityGrow from '@civ-clone/civ1-city/Rules/City/grow';
import growthCost from '@civ-clone/civ1-city/Rules/City/growth-cost';
import ClientRegistry from '@civ-clone/core-client/ClientRegistry';
import GameDifficultyRegistry from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import { Emperor } from '@civ-clone/civ1-difficulty/Difficulties';
import grow from '../Rules/City/grow';
import growthLimitData from '../AdditionalData/growthLimit';
import created from '@civ-clone/civ1-city/Rules/City/created';
import improvementCreated from '../Rules/CityImprovement/created';
import setUpCity from '@civ-clone/civ1-city/tests/lib/setUpCity';
import CityBuildRegistry from '@civ-clone/core-city-build/CityBuildRegistry';
import AvailableCityBuildItemsRegistry from '@civ-clone/core-city-build/AvailableCityBuildItemsRegistry';
import PlayerWorldRegistry from '@civ-clone/core-player-world/PlayerWorldRegistry';
import TileImprovementRegistry from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import WorkedTileRegistry from '@civ-clone/core-city/WorkedTileRegistry';

describe('city:grow', (): void => {
  const ruleRegistry = new RuleRegistry(),
    cityRegistry = new CityRegistry(),
    cityGrowthRegistry = new CityGrowthRegistry(),
    cityBuildRegistry = new CityBuildRegistry(),
    cityImprovementRegistry = new CityImprovementRegistry(),
    clientRegistry = new ClientRegistry(),
    tileImprovementRegistry = new TileImprovementRegistry(),
    availableCityBuildItemsRegistry = new AvailableCityBuildItemsRegistry(),
    playerWorldRegistry = new PlayerWorldRegistry(),
    workedTileRegistry = new WorkedTileRegistry(ruleRegistry);

  ruleRegistry.register(
    ...cityGrow(cityGrowthRegistry, playerWorldRegistry, workedTileRegistry),
    ...created(
      tileImprovementRegistry,
      cityBuildRegistry,
      cityGrowthRegistry,
      cityRegistry,
      playerWorldRegistry,
      ruleRegistry,
      availableCityBuildItemsRegistry,
      undefined,
      workedTileRegistry
    ),
    ...growthCost(new GameDifficultyRegistry(), clientRegistry),
    ...grow(cityImprovementRegistry),
    ...improvementCreated(cityImprovementRegistry)
  );

  it('should have 50% full food storage with a granary', async (): Promise<void> => {
    const city = await setUpCity({
        ruleRegistry,
        cityGrowthRegistry,
        playerWorldRegistry,
        workedTileRegistry,
      }),
      cityGrowth = cityGrowthRegistry.getByCity(city);

    new Granary(city, ruleRegistry);

    (
      [
        [15, 2, 30],
        [20, 3, 40],
        [25, 4, 50],
        [30, 5, 60],
        [35, 6, 70],
        [40, 7, 80],
        [45, 8, 90],
        [50, 9, 100],
      ] as [number, number, number][]
    ).forEach(([expectedFoodStorage, expectedSize, expectedCost]): void => {
      cityGrowth.grow();

      expect(cityGrowth.size()).to.equal(expectedSize);
      expect(cityGrowth.cost().value()).to.equal(expectedCost);
      expect(cityGrowth.progress().value()).to.equal(expectedFoodStorage);
    });
  });

  it('should store as much for a computer player, whose food box differs by level', async (): Promise<void> => {
    const rules = new RuleRegistry(),
      growths = new CityGrowthRegistry(),
      improvements = new CityImprovementRegistry(),
      difficulty = new GameDifficultyRegistry(),
      city = await setUpCity({
        ruleRegistry: rules,
        cityGrowthRegistry: growths,
      }),
      // With no client, it isn't a person's.
      cityGrowth = growths.getByCity(city);

    difficulty.set(Emperor);
    rules.register(
      ...cityGrow(growths),
      ...growthCost(difficulty, new ClientRegistry()),
      ...grow(improvements),
      ...improvementCreated(improvements)
    );
    new Granary(city, rules);
    cityGrowth.grow();

    expect(cityGrowth.cost().value()).to.equal(24);
    expect(cityGrowth.progress().value()).to.equal(15);
  });

  it('should shrink a city back to 10 without an Aqueduct, with the Aqueduct as its cause', async (): Promise<void> => {
    const causes: unknown[] = [],
      city = await setUpCity({
        size: 10,
        ruleRegistry,
        cityGrowthRegistry,
        playerWorldRegistry,
        workedTileRegistry,
      }),
      cityGrowth = cityGrowthRegistry.getByCity(city);

    ruleRegistry.register(
      new Shrink(
        new Effect((shrunk: CityGrowth, cause: unknown): void => {
          if (shrunk === cityGrowth) {
            causes.push(cause);
          }
        })
      )
    );

    cityGrowth.grow();

    expect(cityGrowth.size()).to.equal(10);
    expect(causes).to.deep.equal([Aqueduct]);
  });

  // civ-clone/web-renderer#2374: v474.05 fills the store from size 11, then takes the citizen back.
  it('should keep the food of the size it grew to in a Granary, when it shrinks back without an Aqueduct', async (): Promise<void> => {
    const city = await setUpCity({
        size: 10,
        ruleRegistry,
        cityGrowthRegistry,
        playerWorldRegistry,
        workedTileRegistry,
      }),
      cityGrowth = cityGrowthRegistry.getByCity(city);

    new Granary(city, ruleRegistry);
    cityGrowth.grow();

    expect(cityGrowth.size()).to.equal(10);
    expect(cityGrowth.progress().value()).to.equal(60);
  });

  // civ-clone/web-renderer#781: what a renderer is told in place of turns to a growth that won't happen.
  it('sends the Aqueduct a city at size 10 needs to grow, and nothing below that or once it has one', async (): Promise<void> => {
    const [additionalData] = growthLimitData(cityImprovementRegistry),
      small = cityGrowthRegistry.getByCity(
        await setUpCity({
          size: 9,
          ruleRegistry,
          cityGrowthRegistry,
          playerWorldRegistry,
          workedTileRegistry,
        })
      ),
      city = await setUpCity({
        size: 10,
        ruleRegistry,
        cityGrowthRegistry,
        playerWorldRegistry,
        workedTileRegistry,
      }),
      cityGrowth = cityGrowthRegistry.getByCity(city);

    expect(additionalData.key()).to.equal('limit');
    expect(additionalData.data(small)).to.equal(null);
    expect(additionalData.data(cityGrowth)).to.deep.equal({
      size: 10,
      needs: 'Aqueduct',
    });

    new Aqueduct(city, ruleRegistry);

    expect(additionalData.data(cityGrowth)).to.equal(null);

    cityGrowth.grow();

    expect(cityGrowth.size()).to.equal(11);
  });

  it('sends the Aqueduct again for a city past 10 that loses its Aqueduct', async (): Promise<void> => {
    const [additionalData] = growthLimitData(cityImprovementRegistry),
      city = await setUpCity({
        size: 10,
        ruleRegistry,
        cityGrowthRegistry,
        playerWorldRegistry,
        workedTileRegistry,
      }),
      cityGrowth = cityGrowthRegistry.getByCity(city),
      aqueduct = new Aqueduct(city, ruleRegistry);

    cityGrowth.grow();
    cityGrowth.grow();

    expect(cityGrowth.size()).to.equal(12);
    expect(additionalData.data(cityGrowth)).to.equal(null);

    cityImprovementRegistry.unregister(aqueduct);

    expect(additionalData.data(cityGrowth)).to.deep.equal({
      size: 10,
      needs: 'Aqueduct',
    });

    // And it doesn't grow: the growth is undone.
    cityGrowth.grow();

    expect(cityGrowth.size()).to.equal(12);
  });
});
