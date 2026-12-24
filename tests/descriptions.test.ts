import * as CityImprovements from '../CityImprovements';
import {
  Automobile,
  Combustion,
  Gunpowder,
  Industrialization,
  MassProduction,
  Plastics,
} from '@civ-clone/civ1-science/Advances';
import { Pollution } from '@civ-clone/civ1-world/TileImprovements';
import { EffectDescription } from '@civ-clone/core-rule/Description';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Rule from '@civ-clone/core-rule/Rule';
import Yield from '@civ-clone/core-yield/Yield';
import { expect } from 'chai';
import cost from '../Rules/City/cost';
import grow from '../Rules/City/grow';
import pollution from '../Rules/City/pollution';
import pollutionDivisor from '../Rules/City/pollution-divisor';
import researchComplete from '../Rules/Player/research-complete';
import unitCreated from '../Rules/Unit/created';
import { Corruption } from '../Yields';
import courthouse from '../Rules/City/yield';
import yieldModifier from '../Rules/City/yield-modifier';

// What the rules say they do, for the Civilopedia (civ-clone/web-renderer#1196), checked against what they do.

type Class = Function & { name: string };

// A registry where every city has `improvements`, made without a city, as the rules only ask `instanceof`.
const registryOf = (...improvements: Class[]): any => ({
    getByCity: (): CityImprovement[] =>
      improvements.map((Improvement) => Object.create(Improvement.prototype)),
  }),
  described = (rules: Rule[]): [Rule, EffectDescription][] =>
    rules.flatMap((rule: Rule) =>
      rule
        .descriptions()
        .map((description): [Rule, EffectDescription] => [rule, description])
    ),
  city: any = { player: (): null => null };

describe('descriptions', (): void => {
  it('each discovery that takes the Barracks says so, and is the one its rule acts on (civ-clone/web-renderer#1281)', (): void => {
    const cases = described(researchComplete());

    expect(
      cases.map(([, { type, subject, advance }]) => [type, subject, advance])
    ).to.eql([
      ['lost_on_discovery', CityImprovements.Barracks, Gunpowder],
      ['lost_on_discovery', CityImprovements.Barracks, Combustion],
    ]);

    cases.forEach(([rule, { advance }]): void => {
      const Advance = advance as new () => unknown;

      expect(rule.validate({} as any, new Advance() as any)).to.be.true;
      expect(
        rule.validate(
          {} as any,
          new (advance === Gunpowder ? Combustion : Gunpowder)() as any
        )
      ).to.be.false;
    });
  });

  it('a yield modifier adds the share of the yield it says it does', (): void => {
    const cases = described(yieldModifier(registryOf()));

    expect(cases.length).to.be.greaterThan(0);

    cases.forEach(([, description]): void => {
      expect(description.type).to.equal('yield_percent');

      const Subject = description.subject as Class,
        YieldType = description.yield as typeof Yield,
        needed = (description.needs as Class[] | undefined) ?? [],
        // One of each it needs: a plant needs a Factory or a Mfg. Plant, and a Factory adds twice a plant's share.
        [rule] = yieldModifier(registryOf(Subject, ...needed.slice(-1))).filter(
          (rule: Rule) =>
            rule
              .descriptions()
              .some(
                (other) =>
                  other.subject === Subject && other.yield === YieldType
              )
        ),
        // The running total and the city's base differ, so a share of the wrong one shows.
        total = [new YieldType(80)],
        base = [new YieldType(40)],
        result = rule.process(city, total, base) as Yield,
        of = (description.of === 'base' ? base : total)[0].value();

      expect(rule.validate(city, total, base)).to.true;
      expect(result).to.instanceOf(YieldType);
      // The share added.
      expect(result.value() / of).to.equal(description.value);
    });
  });

  it('the Courthouse takes off the share of the corruption it says it does, leaving what v474.05 leaves', (): void => {
    const [[rule, description]] = described(
      courthouse(registryOf(CityImprovements.Courthouse))
    );

    expect(description.type).to.equal('yield_percent');
    expect(description.yield).to.equal(Corruption);

    [80, 11].forEach((lost: number): void => {
      const yields = [new Corruption(lost)],
        result = rule.process(city, yields) as Yield;

      expect(rule.validate(city, yields)).to.true;
      expect(result).to.instanceOf(Corruption);
      // Corruption is counted below 0: the −50% gives back half, and what's left is rounded down, as `city_leak /= 2`.
      expect(-lost + result.value()).to.equal(-Math.floor(lost / 2));
      if (lost % 2 === 0) {
        expect(result.value() / -lost).to.equal(description.value);
      }
    });
  });

  it('an improvement costs the upkeep it says it does', (): void => {
    const cases = described(cost(registryOf()));

    cases.forEach(([rule, description]): void => {
      expect(description.type).to.equal('upkeep');

      // A Barracks' lines for Prince and above say what a person pays there (`tests/barracksUpkeep`): checked
      //  here is the line a computer player, or a person below Prince, pays.
      if (description.atLeast !== undefined) {
        return;
      }

      const [ruled] = cost(registryOf(description.subject as Class)).filter(
          (other: Rule) =>
            other.descriptions()[0].subject === description.subject &&
            other.descriptions()[0].from === description.from
        ),
        result = ruled.process(city) as Yield;

      // Upkeep is gold lost, so it is counted below 0.
      expect(result.value()).to.equal(-(description.value as number));
      expect(result).to.instanceOf(description.yield as typeof Yield);
      // One line, or a Barracks' three, one for each band of levels.
      expect(rule.descriptions()).to.have.length(
        description.subject === CityImprovements.Barracks ? 3 : 1
      );
    });
  });

  it('every Civ1 improvement says what it costs to keep', (): void => {
    const subjects = described(cost(registryOf())).map(
      ([, description]) => description.subject
    );

    Object.values(CityImprovements).forEach((Improvement): void => {
      expect(subjects, Improvement.name).to.include(Improvement);
    });
  });

  it('a Granary keeps the share of the food box it says it does', (): void => {
    const [[rule, description]] = described(
        grow(registryOf(CityImprovements.Granary))
      ).filter(([, description]) => description.type === 'growth_store'),
      added: Yield[] = [];

    rule.process(
      {
        city: () => city,
        cost: () => ({ value: () => 30 }),
        size: () => 2,
        add: (value: Yield) => added.push(value),
      } as any,
      null
    );

    expect(description.subject).to.equal(CityImprovements.Granary);
    expect(added.map((value) => value.value())).to.eql([
      30 * (description.value as number),
    ]);
  });

  it('an Aqueduct lifts the size limit it says it does', (): void => {
    const descriptions = described(grow(registryOf())).filter(
      ([, description]) => description.type === 'size_limit'
    );

    expect(descriptions.map(([, description]) => description)).to.eql([
      { type: 'size_limit', subject: CityImprovements.Aqueduct, value: 10 },
    ]);
  });

  it('a pollution divisor divides by what it says it does', (): void => {
    described(pollutionDivisor(registryOf())).forEach(
      ([rule, description]): void => {
        expect(description.type).to.equal('pollution_divisor');
        expect(rule.process(city)).to.equal(description.value);
      }
    );
  });

  it('Mass Transit stops the population polluting, and Pollution says what causes it, on the rule that rolls for pollution', (): void => {
    expect(described(pollution()).map(([, description]) => description)).to.eql(
      [
        {
          type: 'pollution_source_removed',
          subject: CityImprovements.MassTransit,
          source: 'population',
        },
        {
          type: 'caused_by',
          subject: Pollution,
          source: 'production',
        },
        {
          type: 'caused_by',
          subject: Pollution,
          source: 'population',
          with: [Industrialization, Automobile, MassProduction, Plastics],
        },
        { type: 'pollution_tolerance', subject: Pollution, value: 20 },
      ]
    );
  });

  it('Barracks give the unit improvement they say they do', (): void => {
    const registered: unknown[] = [],
      [[rule, description]] = described(
        unitCreated(registryOf(CityImprovements.Barracks), {
          register: (improvement: unknown) => registered.push(improvement),
        } as any)
      );

    rule.process({ city: () => city } as any);

    expect(description.type).to.equal('unit_improvement');
    expect(registered).to.have.length(1);
    expect(registered[0]).to.instanceOf(description.improvement as Class);
  });
});
