import { Barracks, Temple, University } from '../CityImprovements';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import { CityImprovementMaintenanceGold } from '../Yields';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import CityImprovementRegistry from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import Client from '@civ-clone/core-client/Client';
import ClientRegistry from '@civ-clone/core-client/ClientRegistry';
import Effect from '@civ-clone/core-rule/Effect';
import GameDifficultyRegistry from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import { Gunpowder } from '@civ-clone/civ1-science/Advances';
import { PERSON_PAYS_UPKEEP_RULE } from '../RuleIds';
import PaysUpkeep from '../Rules/PaysUpkeep';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import PlayerResearchRegistry from '@civ-clone/core-science/PlayerResearchRegistry';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import cityCost, { upkeep } from '../Rules/City/cost';
import { expect } from 'chai';
import paysUpkeep from '../lib/paysUpkeep';
import playerPaysUpkeep from '../Rules/Player/pays-upkeep';
import setUpCity from '@civ-clone/civ1-city/tests/lib/setUpCity';

// civd `CITYMGT.C` `city_process()` (civ-clone/web-renderer#1670): the upkeep loop is inside
//  `if (selected_owner == civnow)`, so only the human's improvements cost anything.
describe('who pays upkeep', (): void => {
  type Seat = 'person' | 'computer' | 'nobody';

  const world = async (
    seat: Seat,
    ...rules: ((clientRegistry: ClientRegistry) => PaysUpkeep[])[]
  ) => {
    const ruleRegistry = new RuleRegistry(),
      cityImprovementRegistry = new CityImprovementRegistry(),
      playerResearchRegistry = new PlayerResearchRegistry(),
      gameDifficultyRegistry = new GameDifficultyRegistry(),
      clientRegistry = new ClientRegistry();

    ruleRegistry.register(
      ...cityCost(
        cityImprovementRegistry,
        playerResearchRegistry,
        gameDifficultyRegistry,
        clientRegistry,
        ruleRegistry
      ),
      ...rules.flatMap((getRules) => getRules(clientRegistry))
    );

    const city = await setUpCity({ ruleRegistry }),
      playerResearch = new PlayerResearch(city.player());

    playerResearchRegistry.register(playerResearch);
    // Barracks cost nothing to keep before Gunpowder.
    playerResearch.addAdvance(Gunpowder);

    if (seat !== 'nobody') {
      clientRegistry.register(
        seat === 'person'
          ? new Client(city.player())
          : new AIClient(city.player())
      );
    }

    [Barracks, Temple, University].forEach((Improvement) =>
      cityImprovementRegistry.register(new Improvement(city, ruleRegistry))
    );

    const charged = (): [string, number][] =>
        city
          .yields()
          .filter(
            (cityYield) => cityYield instanceof CityImprovementMaintenanceGold
          )
          .map((cityYield): [string, number] => [
            (cityYield as CityImprovementMaintenanceGold).cityImprovement()!
              .constructor.name,
            -cityYield.value(),
          ])
          .sort(([a], [b]) => a.localeCompare(b)),
      told = (): number[] =>
        ([Barracks, Temple, University] as (typeof CityImprovement)[]).map(
          (Improvement) =>
            upkeep(Improvement, city.player(), playerResearchRegistry, {
              clientRegistry,
              gameDifficultyRegistry,
              ruleRegistry,
            })
        );

    return { charged, city, clientRegistry, ruleRegistry, told };
  };

  // With no level set a game plays at King, where a person's Barracks cost 1 more.
  const person: [string, number][] = [
      ['Barracks', 2],
      ['Temple', 1],
      ['University', 3],
    ],
    computer: [string, number][] = [
      ['Barracks', 1],
      ['Temple', 1],
      ['University', 3],
    ],
    everyone = () => (): PaysUpkeep[] =>
      [
        new PaysUpkeep(
          'test:everyone',
          new Effect((player: Player): boolean => player instanceof Player)
        ),
      ];

  it('should name its rule for another package to find', (): void => {
    expect(playerPaysUpkeep(new ClientRegistry())[0].id()).to.equal(
      PERSON_PAYS_UPKEEP_RULE
    );
  });

  it('should charge everyone where no rule says who pays', async (): Promise<void> => {
    for (const seat of ['person', 'computer', 'nobody'] as Seat[]) {
      const { charged, city, ruleRegistry, told } = await world(seat);

      expect(paysUpkeep(city.player(), ruleRegistry)).to.equal(true);
      expect(charged()).to.deep.equal(seat === 'person' ? person : computer);
      expect(told()).to.deep.equal(
        (seat === 'person' ? person : computer).map(([, cost]) => cost)
      );
    }
  });

  it('should charge a person, as v474.05', async (): Promise<void> => {
    const { charged, city, ruleRegistry, told } = await world(
      'person',
      playerPaysUpkeep
    );

    expect(paysUpkeep(city.player(), ruleRegistry)).to.equal(true);
    expect(charged()).to.deep.equal(person);
    expect(told()).to.deep.equal([2, 1, 3]);
  });

  (['computer', 'nobody'] as Seat[]).forEach((seat): void => {
    it(`should charge a player played by ${
      seat === 'computer' ? 'the computer' : 'nobody yet'
    } nothing, as v474.05`, async (): Promise<void> => {
      const { charged, city, ruleRegistry, told } = await world(
        seat,
        playerPaysUpkeep
      );

      expect(paysUpkeep(city.player(), ruleRegistry)).to.equal(false);
      expect(charged()).to.deep.equal([]);
      expect(told()).to.deep.equal([0, 0, 0]);
    });
  });

  it('should charge a computer player once another rule says it pays', async (): Promise<void> => {
    const { charged, city, ruleRegistry, told } = await world(
      'computer',
      playerPaysUpkeep,
      everyone()
    );

    expect(paysUpkeep(city.player(), ruleRegistry)).to.equal(true);
    expect(charged()).to.deep.equal(computer);
    expect(told()).to.deep.equal([1, 1, 3]);
  });

  it('should go back to the person alone when that rule is switched off', async (): Promise<void> => {
    const { charged, ruleRegistry } = await world(
      'computer',
      playerPaysUpkeep,
      everyone()
    );

    ruleRegistry
      .get(PaysUpkeep)
      .filter((rule) => rule.id() === 'test:everyone')
      .forEach((rule) => rule.disable());

    expect(charged()).to.deep.equal([]);
  });
});
