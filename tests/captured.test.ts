import {
  ALWAYS_LOST,
  BUILDING_BITS,
  CAPTURED_LOSSES_RULE,
} from '../Rules/City/captured';
import {
  Aqueduct,
  Bank,
  Barracks,
  CityWalls,
  Colosseum,
  Factory,
  Granary,
  Library,
  ManufacturingPlant,
  Marketplace,
  MassTransit,
  University,
} from '../CityImprovements';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import CityImprovementRegistry from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import { InciteRevolt } from '@civ-clone/civ1-unit/Actions';
import { Revolt } from '@civ-clone/civ1-unit/lib/revolt';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Wonder from '@civ-clone/core-wonder/Wonder';
import captured from '../Rules/City/captured';
import { expect } from 'chai';
import setUpCity from '@civ-clone/civ1-city/tests/lib/setUpCity';

class TestWonder extends Wonder {}

// civ-clone/web-renderer#1004: what a captured city loses of its improvements, as v474.05 (civd `CAPTURE.C` `capunit`).
describe('city:captured: improvements lost', (): void => {
  // A city with every one of Civ1's improvements and a Wonder, captured with `cause`; what it keeps, and the rolls left.
  const capture = async (cause: unknown, rolls: number[] = []) => {
    const ruleRegistry = new RuleRegistry(),
      cityImprovementRegistry = new CityImprovementRegistry(),
      city = await setUpCity({ ruleRegistry });

    ruleRegistry.register(
      ...captured(cityImprovementRegistry, () => rolls.shift() ?? 0.99)
    );

    cityImprovementRegistry.register(
      ...[...BUILDING_BITS, TestWonder].map(
        (Type: typeof CityImprovement) => new Type(city, ruleRegistry)
      )
    );

    city.capture(new Player(ruleRegistry), cause);

    return {
      kept: cityImprovementRegistry
        .getByCity(city)
        .map((improvement: CityImprovement) => improvement.constructor),
      rolls,
    };
  };

  it('should keep the improvements on the odd bits on a conquest that rolls 0, and lose the rest', async (): Promise<void> => {
    const { kept, rolls } = await capture(undefined, [0.49, 0.25]);

    expect(kept).eql([
      Barracks,
      Library,
      CityWalls,
      Bank,
      University,
      Colosseum,
      ManufacturingPlant,
      TestWonder,
    ]);
    // One roll.
    expect(rolls).eql([0.25]);
  });

  it('should keep those on the even bits on a conquest that rolls 1', async (): Promise<void> => {
    const { kept } = await capture(undefined, [0.5]);

    expect(kept).eql([
      Granary,
      Marketplace,
      Aqueduct,
      MassTransit,
      Factory,
      TestWonder,
    ]);
  });

  it('should lose only the Palace, Temple, Courthouse and Cathedral to an incitement, with no roll', async (): Promise<void> => {
    const { kept, rolls } = await capture(
      Object.create(InciteRevolt.prototype),
      [0]
    );

    expect(kept).eql(
      [...BUILDING_BITS, TestWonder].filter(
        (Type: typeof CityImprovement) => !ALWAYS_LOST.includes(Type)
      )
    );
    expect(rolls).eql([0]);
  });

  it('should lose the same to a city going over of its own accord, with no roll (civ-clone/web-renderer#123)', async (): Promise<void> => {
    const { kept, rolls } = await capture(Object.create(Revolt.prototype), [0]);

    expect(kept).eql(
      [...BUILDING_BITS, TestWonder].filter(
        (Type: typeof CityImprovement) => !ALWAYS_LOST.includes(Type)
      )
    );
    expect(rolls).eql([0]);
  });

  it('should be named', (): void => {
    expect(captured()[0].id()).equal(CAPTURED_LOSSES_RULE);
  });
});
