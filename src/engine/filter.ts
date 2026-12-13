import type { PlantSpecies, UserInput } from '../types/index.ts';

/**
 * Evaluates hard agronomic survival rules for a single plant species.
 * A species that fails any survival constraint is strictly excluded so
 * farmers are never advised to plant species likely to rot or desiccate.
 */
export function passesAgronomicFilters(
  plant: PlantSpecies,
  input: Pick<UserInput, 'soil' | 'water'>
): boolean {
  // 1. Waterlogging guardrail: never allow root-rot-prone plants in waterlogged fields
  if (input.water === 'High_Waterlogged' && plant.waterlogging_tolerance === false) {
    return false;
  }

  // 2. Drought guardrail: rainfed zero-irrigation land only supports Zero_to_Low water plants
  if (input.water === 'Zero_Rainfed' && plant.water_requirement !== 'Zero_to_Low') {
    return false;
  }

  // 3. Low water guardrail: exclude High water requirement plants
  if (input.water === 'Low' && plant.water_requirement === 'High') {
    return false;
  }

  // 4. Salinity guardrail: exclude salt-intolerant species on sandy/saline soils
  if (input.soil === 'Sandy_Saline' && plant.salinity_tolerance === 'None') {
    return false;
  }

  // 5. Soil compatibility check
  if (!plant.soil_types.includes(input.soil)) {
    return false;
  }

  return true;
}
