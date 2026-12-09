import { High, Low } from '@civ-clone/core-rule/Priorities';
import {
  generateGenerator,
  generateWorld,
} from '@civ-clone/core-world/tests/lib/buildWorld';
import { Grassland } from '@civ-clone/civ1-world/Terrains';
import PlayerWorldRegistry from '@civ-clone/core-player-world/PlayerWorldRegistry';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import CityImprovementRegistry from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import Effect from '@civ-clone/core-rule/Effect';
import Engine from '@civ-clone/core-engine/Engine';
import { Palace } from '../CityImprovements';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import captured from '../Rules/City/captured';
import cityDestroyed from '../Rules/City/destroyed';
import cityLost from '../Rules/City/lost';
import { expect } from 'chai';
import improvementCreated from '../Rules/CityImprovement/created';
import improvementDestroyed from '../Rules/CityImprovement/destroyed';
import setUpCity from '@civ-clone/civ1-city/tests/lib/setUpCity';

// Compared by id: a failing deep comparison of a `City` would walk its whole world.
const ids = (...objects: ({ id(): string } | null)[]): (string | null)[] =>
  objects.map((object) => object?.id() ?? null);

// civ-clone/web-renderer#460: `palace:changed (player, from, to)`, once for each change of a civilization's capital.
describe('palace:changed', (): void => {
  // A capital of `player`'s with a Palace, and the rules that tell its changes; `razeFirst` destroys the city in its
  //  capture ahead of this package's capture rule, as civ1-city's shrink can, or after it.
  const setUp = async ({ razeFirst }: { razeFirst?: boolean } = {}) => {
    const ruleRegistry = new RuleRegistry(),
      cityImprovementRegistry = new CityImprovementRegistry(),
      engine = new Engine(),
      told: (string | null)[][] = [],
      player = new Player(ruleRegistry),
      world = await generateWorld(
        generateGenerator(12, 12, Grassland),
        ruleRegistry
      ),
      playerWorldRegistry = new PlayerWorldRegistry(),
      cityAt = (owner: Player, x: number, y: number): Promise<City> =>
        setUpCity({
          ruleRegistry,
          player: owner,
          world,
          tile: world.get(x, y),
          playerWorldRegistry,
        });

    engine.on(
      'palace:changed',
      (who: Player, from: City | null, to: City | null): void => {
        told.push(ids(who, from, to));
      }
    );

    ruleRegistry.register(
      ...improvementCreated(cityImprovementRegistry, engine),
      ...improvementDestroyed(cityImprovementRegistry, engine),
      ...captured(cityImprovementRegistry, () => 0.99),
      ...cityDestroyed(cityImprovementRegistry),
      ...cityLost(cityImprovementRegistry, engine)
    );

    if (razeFirst !== undefined) {
      ruleRegistry.register(
        new Captured(
          razeFirst ? new High() : new Low(),
          new Effect((city: City): void => city.destroy())
        )
      );
    }

    const capital = await cityAt(player, 1, 1),
      other = await cityAt(player, 6, 1);

    new Palace(capital, ruleRegistry);
    told.length = 0;

    return {
      capital,
      cityAt,
      cityImprovementRegistry,
      other,
      player,
      ruleRegistry,
      told,
    };
  };

  it('is told when a first Palace is built', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      cityImprovementRegistry = new CityImprovementRegistry(),
      engine = new Engine(),
      told: (string | null)[][] = [];

    engine.on(
      'palace:changed',
      (who: Player, from: City | null, to: City | null) =>
        told.push(ids(who, from, to))
    );
    ruleRegistry.register(
      ...improvementCreated(cityImprovementRegistry, engine)
    );

    const city = await setUpCity({ ruleRegistry });

    new Palace(city, ruleRegistry);

    expect(told).to.deep.equal([ids(city.player(), null, city)]);
  });

  it('is told once, from the old capital to the new, when a Palace is built elsewhere', async (): Promise<void> => {
    const { capital, other, player, ruleRegistry, told } = await setUp();

    new Palace(other, ruleRegistry);

    expect(told).to.deep.equal([ids(player, capital, other)]);
  });

  it('is told when the Palace is sold or sabotaged, once', async (): Promise<void> => {
    const { capital, cityImprovementRegistry, player, told } = await setUp(),
      [palace] = cityImprovementRegistry.getByType(Palace);

    palace.destroy();
    palace.destroy();

    expect(told).to.deep.equal([ids(player, capital, null)]);
  });

  it('is told for the old owner, never the capturer, when the capital is captured', async (): Promise<void> => {
    const { capital, player, ruleRegistry, told } = await setUp(),
      capturer = new Player(ruleRegistry);

    capital.capture(capturer);

    expect(told).to.deep.equal([ids(player, capital, null)]);
  });

  it("leaves the capturer's own capital as it was", async (): Promise<void> => {
    const { capital, cityAt, player, ruleRegistry, told } = await setUp(),
      capturer = new Player(ruleRegistry),
      theirs = await cityAt(capturer, 1, 8);

    new Palace(theirs, ruleRegistry);
    told.length = 0;

    capital.capture(capturer);

    expect(told).to.deep.equal([ids(player, capital, null)]);
  });

  [true, false].forEach((razeFirst: boolean): void => {
    it(`is told once, for the old owner, when a size 1 capital is razed in its capture ${
      razeFirst ? 'before' : 'after'
    } its improvements are taken`, async (): Promise<void> => {
      const { capital, player, ruleRegistry, told } = await setUp({
          razeFirst,
        }),
        capturer = new Player(ruleRegistry);

      capital.capture(capturer);

      expect(capital.destroyed()).true;
      expect(told).to.deep.equal([ids(player, capital, null)]);
    });
  });

  it('is told when the capital is destroyed, starved or razed, by nobody', async (): Promise<void> => {
    const { capital, player, told } = await setUp();

    capital.destroy();

    expect(told).to.deep.equal([ids(player, capital, null)]);
  });
});
