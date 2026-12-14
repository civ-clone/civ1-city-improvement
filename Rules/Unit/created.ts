import {
  CityImprovementRegistry,
  instance as cityImprovementRegistryInstance,
} from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import {
  UnitImprovementRegistry,
  instance as unitImprovementRegistryInstance,
} from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import { BARRACKS_VETERAN_RULE } from '../../RuleIds';
import { Barracks } from '../../CityImprovements';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Created from '@civ-clone/core-unit/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import Unit from '@civ-clone/core-unit/Unit';
import { Veteran } from '@civ-clone/civ1-unit/UnitImprovements';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';

export const getRules: (
  cityImprovementRegistry?: CityImprovementRegistry,
  unitImprovementRegistry?: UnitImprovementRegistry,
  ruleRegistry?: RuleRegistry
) => Created[] = (
  cityImprovementRegistry: CityImprovementRegistry = cityImprovementRegistryInstance,
  unitImprovementRegistry: UnitImprovementRegistry = unitImprovementRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): Created[] => [
  // A unit built in a city with Barracks is a veteran, granted as a promotion, so an add-on can give something else in
  //  its place (core-unit-promotion's `GrantPromotion`).
  new Created(
    BARRACKS_VETERAN_RULE,
    new Criterion((unit: Unit): boolean => unit.city() !== null),
    new Criterion((unit: Unit): boolean =>
      cityImprovementRegistry
        .getByCity(unit.city()!)
        .some(
          (cityImprovement: CityImprovement) =>
            cityImprovement instanceof Barracks
        )
    ),
    new Effect((unit: Unit): void => {
      grantPromotion(
        unit,
        Veteran,
        'building',
        { ruleRegistry, unitImprovementRegistry },
        Barracks
      );
    }),
    new Description({
      type: 'unit_improvement',
      subject: Barracks,
      improvement: Veteran,
    })
  ),
];

export default getRules;
