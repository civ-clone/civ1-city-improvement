import * as Items from '../CityImprovements';
import buildItems from '../buildOrder';
import { expect } from 'chai';

describe('buildOrder', (): void => {
  it("lists every city improvement once, in the original game's order", (): void => {
    expect(buildItems.map((Item) => Item.name)).to.deep.equal([
      'Palace',
      'Barracks',
      'Granary',
      'Temple',
      'Marketplace',
      'Library',
      'Courthouse',
      'CityWalls',
      'Aqueduct',
      'Bank',
      'Cathedral',
      'University',
      'MassTransit',
      'Colosseum',
      'Factory',
      'ManufacturingPlant',
      'SdiDefence',
      'RecyclingCenter',
      'PowerPlant',
      'HydroPlant',
      'NuclearPlant',
    ]);
    expect(new Set(buildItems).size).to.equal(buildItems.length);
    expect(
      Object.values(Items).filter((Item) => !buildItems.includes(Item as never))
    ).to.deep.equal([]);
  });
});
