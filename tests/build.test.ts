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
} from '../CityImprovements';
import {
  Banking,
  CeremonialBurial,
  CodeOfLaws,
  Construction,
  Currency,
  Electronics,
  Industrialization,
  Masonry,
  MassProduction,
  NuclearPower,
  Pottery,
  Recycling,
  Refining,
  Religion,
  Robotics,
  Superconductor,
  Writing,
  University as UniversityAdvance,
} from '@civ-clone/civ1-science/Advances';
import Advance from '@civ-clone/core-science/Advance';
import AdvanceRegistry from '@civ-clone/core-science/AdvanceRegistry';
import AvailableCityBuildItemsRegistry from '@civ-clone/core-city-build/AvailableCityBuildItemsRegistry';
import Buildable from '@civ-clone/core-city-build/Buildable';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityBuildRegistry from '@civ-clone/core-city-build/CityBuildRegistry';
import CityGrowthRegistry from '@civ-clone/core-city-growth/CityGrowthRegistry';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import CityImprovementRegistry from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import { Hills, Mountains, Ocean, River } from '@civ-clone/civ1-world/Terrains';
import City from '@civ-clone/core-city/City';
import CityRegistry from '@civ-clone/core-city/CityRegistry';
import PlayerResearchRegistry from '@civ-clone/core-science/PlayerResearchRegistry';
import PlayerWorldRegistry from '@civ-clone/core-player-world/PlayerWorldRegistry';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import TileImprovementRegistry from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import added from '@civ-clone/civ1-science/Rules/Player/added';
import build from '../Rules/City/build';
import cityCreated from '@civ-clone/civ1-city/Rules/City/created';
import created from '../Rules/City/created';
import { expect } from 'chai';
import improvementCreated from '../Rules/CityImprovement/created';
import setUpCity from '@civ-clone/civ1-city/tests/lib/setUpCity';

// `setUpCity` builds an all-Grassland world, where a Hydro Plant can't be built: give it a Mountains neighbour.
const addMountainsNorthOf = (city: City): void =>
  city.tile().getNeighbour('n').setTerrain(new Mountains());

describe('city:build', (): void => {
  const ruleRegistry = new RuleRegistry(),
    cityBuildRegistry = new CityBuildRegistry(),
    cityGrowthRegistry = new CityGrowthRegistry(),
    cityImprovementRegistry = new CityImprovementRegistry(),
    cityRegistry = new CityRegistry(),
    availableCityBuildItemsRegistry = new AvailableCityBuildItemsRegistry(),
    playerResearchRegistry = new PlayerResearchRegistry(),
    playerWorldRegistry = new PlayerWorldRegistry(),
    tileImprovementRegistry = new TileImprovementRegistry(),
    advanceRegistry = new AdvanceRegistry();

  ruleRegistry.register(
    // Only the rule that gives a player its research: with civ1-science's random starting advances, every
    // `to.not.include` assertion below would be a coin toss on whether the player happened to start with the advance
    // the test is about to add. Before civ-clone/web-renderer#1646 these rules included them, and a fourth argument
    // fixed the draw; they are a rule set's to register now.
    ...added(advanceRegistry, playerResearchRegistry, ruleRegistry).filter(
      (rule) => rule.id() !== 'civ1-science:player/added/starting-advances'
    ),
    ...build(cityImprovementRegistry, playerResearchRegistry),
    ...cityCreated(
      tileImprovementRegistry,
      cityBuildRegistry,
      cityGrowthRegistry,
      cityRegistry,
      playerWorldRegistry,
      ruleRegistry
    ),
    ...created(cityRegistry, cityImprovementRegistry, ruleRegistry),
    ...improvementCreated(cityImprovementRegistry)
  );

  advanceRegistry.register(
    Banking,
    CeremonialBurial,
    CodeOfLaws,
    Construction,
    Currency,
    Electronics,
    Industrialization,
    Masonry,
    MassProduction,
    NuclearPower,
    Pottery,
    Recycling,
    Refining,
    Religion,
    Robotics,
    Superconductor,
    Writing,
    UniversityAdvance
  );

  availableCityBuildItemsRegistry.register(
    ...([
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
    ] as unknown as (typeof Buildable)[])
  );

  it('should not be possible to build an improvement in a city that already contains one', async (): Promise<void> => {
    const city = await setUpCity({
        ruleRegistry,
        playerWorldRegistry,
        cityGrowthRegistry,
      }),
      cityBuild = new CityBuild(
        city,
        availableCityBuildItemsRegistry,
        ruleRegistry
      );

    cityImprovementRegistry.register(new Barracks(city, ruleRegistry));

    expect(
      cityBuild.available().map((buildItem) => buildItem.item())
    ).to.not.include(Barracks);
  });

  ([Barracks] as (typeof CityImprovement)[]).forEach((Improvement): void => {
    it(`should be possible to build ${Improvement.name} in a city without discovering a specific advance`, async (): Promise<void> => {
      const city = await setUpCity({
          ruleRegistry,
          playerWorldRegistry,
          cityGrowthRegistry,
        }),
        cityBuild = new CityBuild(
          city,
          availableCityBuildItemsRegistry,
          ruleRegistry
        );

      expect(
        cityBuild.available().map((buildItem) => buildItem.item())
      ).to.include(Improvement);
    });
  });

  (
    [
      [Aqueduct, Construction],
      [Cathedral, Religion],
      [CityWalls, Masonry],
      [Colosseum, Construction],
      [Factory, Industrialization],
      [Granary, Pottery],
      [HydroPlant, Electronics],
      [Library, Writing],
      [ManufacturingPlant, Robotics],
      [Marketplace, Currency],
      [MassTransit, MassProduction],
      [NuclearPlant, NuclearPower],
      [RecyclingCenter, Recycling],
      [SdiDefence, Superconductor],
      [Temple, CeremonialBurial],
    ] as [typeof CityImprovement, typeof Advance][]
  ).forEach(([CityImprovementType, RequiredAdvance]) =>
    it(`should be possible to build ${CityImprovementType.name} in a city once you have discovered ${RequiredAdvance.name}`, async (): Promise<void> => {
      const city = await setUpCity({
          ruleRegistry,
          playerWorldRegistry,
          cityGrowthRegistry,
        }),
        cityBuild = new CityBuild(
          city,
          availableCityBuildItemsRegistry,
          ruleRegistry
        ),
        playerResearch = playerResearchRegistry.getByPlayer(city.player());

      addMountainsNorthOf(city);

      expect(
        cityBuild.available().map((buildItem) => buildItem.item())
      ).to.not.include(CityImprovementType);

      playerResearch.addAdvance(RequiredAdvance);

      expect(
        cityBuild.available().map((buildItem) => buildItem.item())
      ).to.include(CityImprovementType);
    })
  );

  (
    [
      [Bank, Marketplace, Banking],
      [PowerPlant, Factory, Refining],
      [University, Library, UniversityAdvance],
    ] as [
      typeof CityImprovement,
      typeof CityImprovement,
      ...(typeof Advance)[]
    ][]
  ).forEach(([CityImprovementType, Prerequisite, ...Advances]): void => {
    it(`should be possible to build ${
      CityImprovementType.name
    } in a city once you have built ${
      Prerequisite.name
    } and discovered ${Advances.map((Advance) => Advance.name).join(
      ', '
    )}`, async (): Promise<void> => {
      const city = await setUpCity({
          ruleRegistry,
          playerWorldRegistry,
          cityGrowthRegistry,
        }),
        cityBuild = new CityBuild(
          city,
          availableCityBuildItemsRegistry,
          ruleRegistry
        ),
        playerResearch = playerResearchRegistry.getByPlayer(city.player());

      addMountainsNorthOf(city);

      expect(
        cityBuild.available().map((buildItem) => buildItem.item())
      ).to.not.include(CityImprovementType);

      Advances.forEach((Advance) => playerResearch.addAdvance(Advance));

      expect(
        cityBuild.available().map((buildItem) => buildItem.item())
      ).to.not.include(CityImprovementType);

      cityImprovementRegistry.register(new Prerequisite(city));

      expect(
        cityBuild.available().map((buildItem) => buildItem.item())
      ).to.include(CityImprovementType);
    });
  });

  (
    [
      [HydroPlant, Factory, Electronics, NuclearPlant, PowerPlant],
      [NuclearPlant, Factory, NuclearPower, PowerPlant, HydroPlant],
      [PowerPlant, Factory, Refining, HydroPlant, NuclearPlant],
      [Courthouse, CodeOfLaws, Palace],
    ] as [
      typeof CityImprovement,
      typeof CityImprovement,
      typeof Advance,
      ...(typeof CityImprovement)[]
    ][]
  ).forEach(
    ([
      CityImprovementType,
      PrerequisiteImprovement,
      Advance,
      ...BlockingImprovements
    ]): void => {
      BlockingImprovements.forEach((BlockingImprovement) =>
        it(`should not be possible to build ${CityImprovementType.name} in a city that has a ${BlockingImprovement.name}`, async (): Promise<void> => {
          const city = await setUpCity({
              ruleRegistry,
              playerWorldRegistry,
              cityGrowthRegistry,
            }),
            cityBuild = new CityBuild(
              city,
              availableCityBuildItemsRegistry,
              ruleRegistry
            ),
            playerResearch = playerResearchRegistry.getByPlayer(city.player());

          addMountainsNorthOf(city);

          cityImprovementRegistry.register(new PrerequisiteImprovement(city));

          expect(
            cityBuild.available().map((buildItem) => buildItem.item())
          ).to.not.include(CityImprovementType);

          playerResearch.addAdvance(Advance);

          expect(
            cityBuild.available().map((buildItem) => buildItem.item())
          ).to.include(CityImprovementType);

          cityImprovementRegistry.register(new BlockingImprovement(city));

          expect(
            cityBuild.available().map((buildItem) => buildItem.item())
          ).to.not.include(CityImprovementType);
        })
      );
    }
  );

  (
    [
      ['Mountains', [['n', Mountains]], true],
      ['a River', [['se', River]], true],
      [
        'Mountains and Ocean',
        [
          ['w', Ocean],
          ['sw', Mountains],
        ],
        true,
      ],
      ['only Grassland', [], false],
      [
        'Hills and Ocean',
        [
          ['n', Hills],
          ['e', Ocean],
        ],
        false,
      ],
    ] as [
      string,
      [string, typeof Hills | typeof Mountains | typeof Ocean | typeof River][],
      boolean
    ][]
  ).forEach(([description, neighbours, buildable]): void =>
    it(`should ${
      buildable ? '' : 'not '
    }be possible to build HydroPlant in a city next to ${description}`, async (): Promise<void> => {
      const city = await setUpCity({
          ruleRegistry,
          playerWorldRegistry,
          cityGrowthRegistry,
        }),
        cityBuild = new CityBuild(
          city,
          availableCityBuildItemsRegistry,
          ruleRegistry
        );

      neighbours.forEach(([direction, TerrainType]) =>
        city
          .tile()
          .getNeighbour(direction as 'n')
          .setTerrain(new TerrainType())
      );

      cityImprovementRegistry.register(new Factory(city));
      playerResearchRegistry.getByPlayer(city.player()).addAdvance(Electronics);

      const available = cityBuild
        .available()
        .map((buildItem) => buildItem.item());

      if (buildable) {
        expect(available).to.include(HydroPlant);

        return;
      }

      expect(available).to.not.include(HydroPlant);
    })
  );

  it('should not be possible to build Factory in a city that has a ManufacturingPlant', async (): Promise<void> => {
    const city = await setUpCity({
        ruleRegistry,
        playerWorldRegistry,
        cityGrowthRegistry,
      }),
      cityBuild = new CityBuild(
        city,
        availableCityBuildItemsRegistry,
        ruleRegistry
      );

    playerResearchRegistry
      .getByPlayer(city.player())
      .addAdvance(Industrialization);

    expect(
      cityBuild.available().map((buildItem) => buildItem.item())
    ).to.include(Factory);

    cityImprovementRegistry.register(new ManufacturingPlant(city));

    expect(
      cityBuild.available().map((buildItem) => buildItem.item())
    ).to.not.include(Factory);
  });

  it('should not be possible to build HydroPlant in a city on a River with no River or Mountains around it', async (): Promise<void> => {
    const city = await setUpCity({
        ruleRegistry,
        playerWorldRegistry,
        cityGrowthRegistry,
      }),
      cityBuild = new CityBuild(
        city,
        availableCityBuildItemsRegistry,
        ruleRegistry
      );

    city.tile().setTerrain(new River());
    cityImprovementRegistry.register(new Factory(city));
    playerResearchRegistry.getByPlayer(city.player()).addAdvance(Electronics);

    expect(
      cityBuild.available().map((buildItem) => buildItem.item())
    ).to.not.include(HydroPlant);

    city.tile().getNeighbour('e').setTerrain(new River());

    expect(
      cityBuild.available().map((buildItem) => buildItem.item())
    ).to.include(HydroPlant);
  });
});
