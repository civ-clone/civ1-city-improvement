import { FusionPower } from '@civ-clone/civ1-science/Advances';
import { Grassland, Ocean } from '@civ-clone/civ1-world/Terrains';
import { NuclearPlant, Temple } from '../CityImprovements';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import AdvanceRegistry from '@civ-clone/core-science/AdvanceRegistry';
import City from '@civ-clone/core-city/City';
import CityGrowthRegistry from '@civ-clone/core-city-growth/CityGrowthRegistry';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import CityImprovementRegistry from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import CityRegistry from '@civ-clone/core-city/CityRegistry';
import { Low } from '@civ-clone/core-rule/Priorities';
import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import Client from '@civ-clone/core-client/Client';
import ClientRegistry from '@civ-clone/core-client/ClientRegistry';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Engine from '@civ-clone/core-engine/Engine';
import FillGenerator from '@civ-clone/simple-world-generator/tests/lib/FillGenerator';
import { MELTDOWN_RULE } from '../RuleIds';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import PlayerResearchRegistry from '@civ-clone/core-science/PlayerResearchRegistry';
import { Pollution } from '@civ-clone/civ1-world/TileImprovements';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import { Production } from '@civ-clone/library-city/Yields';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import TileImprovementRegistry from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import World from '@civ-clone/core-world/World';
import built from '@civ-clone/civ1-world/Rules/TileImprovement/built';
import { expect } from 'chai';
import meltdown, { MELTDOWN_PRIORITY } from '../Rules/City/meltdown';
import setUpCity from '@civ-clone/civ1-city/tests/lib/setUpCity';

// civ-clone/web-renderer#1280: a Nuclear Plant in a city of the human's in civil disorder, whose player doesn't know
//  Fusion Power, melts down 1 time in 3, as v474.05 (civd `CITYMGT.C` ~1855).
describe('city:process-yield:meltdown', (): void => {
  // `rolls` are what the random number generator returns, in turn, then 0.99 (no meltdown, no fallout).
  const setUp = async ({
    disorder = true,
    owner = 'human',
    plant = true,
    fusionPower = false,
    rolls = [0],
    neighbour = false,
    settledByLow = false,
  }: {
    disorder?: boolean;
    owner?: 'human' | 'computer';
    plant?: boolean;
    fusionPower?: boolean;
    rolls?: number[];
    neighbour?: boolean;
    settledByLow?: boolean;
  } = {}) => {
    const ruleRegistry = new RuleRegistry(),
      clientRegistry = new ClientRegistry(),
      cityRegistry = new CityRegistry(),
      cityGrowthRegistry = new CityGrowthRegistry(),
      cityImprovementRegistry = new CityImprovementRegistry(),
      playerResearchRegistry = new PlayerResearchRegistry(),
      tileImprovementRegistry = new TileImprovementRegistry(),
      engine = new Engine(),
      world = new World(new FillGenerator(7, 7, Grassland), ruleRegistry),
      events: City[] = [];

    let disordered = disorder;

    await world.build();

    const city = await setUpCity({
        size: 7,
        world,
        tile: world.get(3, 3),
        ruleRegistry,
        cityGrowthRegistry,
        tileImprovementRegistry,
      }),
      playerResearch = new PlayerResearch(
        city.player(),
        new AdvanceRegistry(),
        ruleRegistry
      ),
      // Next door, as v474.05 halves every city in the area.
      other = neighbour
        ? await setUpCity({
            size: 5,
            world,
            tile: world.get(4, 3),
            ruleRegistry,
            cityGrowthRegistry,
            tileImprovementRegistry,
          })
        : null;

    ruleRegistry.register(
      ...built(tileImprovementRegistry, engine),
      new CivilDisorder(
        new Criterion((disorderCity: City): boolean => disorderCity === city),
        new Effect((): boolean => disordered)
      ),

      ...meltdown({
        cityGrowthRegistry,
        cityImprovementRegistry,
        cityRegistry,
        clientRegistry,
        engine,
        playerResearchRegistry,
        randomNumberGenerator: (): number => rolls.shift() ?? 0.99,
        ruleRegistry,
        tileImprovementRegistry,
      }),
      // Registered after the meltdown, so only the priorities put it first.
      // As civ1-city-happiness's `settle-captured-disorder`, at `Low`: the city captured into disorder is settled.
      ...(settledByLow
        ? [
            new ProcessYield(
              new Low(),
              new Effect((): void => {
                disordered = false;
              })
            ),
          ]
        : [])
    );

    cityRegistry.register(city);

    if (other !== null) {
      cityRegistry.register(other);
    }

    playerResearchRegistry.register(playerResearch);

    if (fusionPower) {
      playerResearch.addAdvance(FusionPower);
    }

    clientRegistry.register(
      owner === 'human'
        ? new Client(city.player())
        : new AIClient(city.player())
    );

    cityImprovementRegistry.register(new Temple(city, ruleRegistry));

    if (plant) {
      cityImprovementRegistry.register(new NuclearPlant(city, ruleRegistry));
    }

    engine.on('city:nuclear-meltdown', (meltdownCity: City) =>
      events.push(meltdownCity)
    );

    const process = (): void => {
        ruleRegistry.process(
          ProcessYield,
          new Production(10),
          city,
          [] as never
        );
      },
      size = (of: City = city): number =>
        cityGrowthRegistry.getByCity(of).size(),
      hasPlant = (): boolean =>
        cityImprovementRegistry
          .getByCity(city)
          .some(
            (improvement: CityImprovement): boolean =>
              improvement instanceof NuclearPlant && !improvement.destroyed()
          ),
      polluted = (): Tile[] =>
        [city.tile(), ...city.tile().getNeighbours()].filter((tile: Tile) =>
          tileImprovementRegistry
            .getByTile(tile)
            .some(
              (improvement: TileImprovement): boolean =>
                improvement instanceof Pollution
            )
        );

    return {
      city,
      cityImprovementRegistry,
      events,
      hasPlant,
      other,
      polluted,
      process,
      rolls,
      ruleRegistry,
      size,
    };
  };

  it('should melt down on a roll under 1 in 3: the city halved, the plant lost, and the client told', async (): Promise<void> => {
    const { city, events, hasPlant, process, size } = await setUp({
      rolls: [0.33],
    });

    process();

    expect(size()).equal(4);
    expect(hasPlant()).false;
    expect(events).eql([city]);
  });

  it('should not melt down on a roll of 1 in 3 or over', async (): Promise<void> => {
    const { events, hasPlant, process, size } = await setUp({
      rolls: [1 / 3],
    });

    process();

    expect(size()).equal(7);
    expect(hasPlant()).true;
    expect(events).eql([]);
  });

  it('should keep the other improvements', async (): Promise<void> => {
    const { city, cityImprovementRegistry, process } = await setUp();

    process();

    expect(
      cityImprovementRegistry
        .getByCity(city)
        .filter((improvement) => !improvement.destroyed())
        .map((improvement) => improvement.constructor)
    ).eql([Temple]);
  });

  (
    [
      ['out of disorder', { disorder: false }],
      ["in a computer player's city", { owner: 'computer' }],
      ['without a Nuclear Plant', { plant: false }],
      ['once Fusion Power is known', { fusionPower: true }],
    ] as [string, Parameters<typeof setUp>[0]][]
  ).forEach(([name, options]): void => {
    it(`should not melt down, or roll, ${name}`, async (): Promise<void> => {
      const { events, process, rolls, size } = await setUp(options);

      process();

      expect(size()).equal(7);
      expect(events).eql([]);
      // The roll is left for something else.
      expect(rolls).eql([0]);
    });
  });

  it('should pollute the land around 2 times in 3, and not the sea', async (): Promise<void> => {
    const { city, polluted, process } = await setUp({
        // The meltdown, then the neighbours' fallout rolls: polluted, clean, then polluted for the rest.
        rolls: [0, 0, 0.67, 0.66, 0.66, 0.66, 0.66, 0.66],
      }),
      [first, second, third, ...rest] = city.tile().getNeighbours();

    third.setTerrain(new Ocean());

    process();

    expect(polluted()).eql([first, ...rest]);
    expect(polluted()).not.include(second);
    expect(polluted()).not.include(city.tile());
  });

  it('should halve every city in the area, rounded down', async (): Promise<void> => {
    const { other, process, size } = await setUp({ neighbour: true });

    process();

    expect(size()).equal(4);
    expect(size(other!)).equal(3);
  });

  it('should judge the disorder after the `Low` rules have settled it', async (): Promise<void> => {
    const { events, process, rolls, size } = await setUp({
      settledByLow: true,
    });

    process();

    expect(MELTDOWN_PRIORITY).greaterThan(new Low().value());
    expect(size()).equal(7);
    expect(events).eql([]);
    expect(rolls).eql([0]);
  });

  it("should not pollute a square already polluted, nor roll for it, nor a neighbouring city's", async (): Promise<void> => {
    const { city, other, polluted, process, rolls, ruleRegistry } = await setUp(
        {
          neighbour: true,
          // The meltdown, then one roll for each of the 6 squares left.
          rolls: [0, 0, 0, 0, 0, 0, 0, 0.5],
        }
      ),
      [first] = city
        .tile()
        .getNeighbours()
        .filter((tile: Tile): boolean => tile !== other!.tile());

    new Pollution(first, ruleRegistry);

    process();

    expect(polluted()).not.include(other!.tile());
    expect(polluted()).length(7);
    expect(rolls).eql([0.5]);
  });

  it('should be the rule the civilopedia describes', (): void => {
    const [rule] = meltdown();

    expect(rule.id()).equal(MELTDOWN_RULE);
    expect(rule.descriptions()).eql([
      { type: 'meltdown', subject: NuclearPlant, until: FusionPower },
    ]);
  });
});
