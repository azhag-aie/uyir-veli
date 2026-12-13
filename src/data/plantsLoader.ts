import type { PlantSpecies } from '../types/index.ts';

export const CANONICAL_SPECIES_COUNT = 31;

let cachedPlants: PlantSpecies[] | null = null;
let inflightPlants: Promise<PlantSpecies[]> | null = null;

export function getCachedPlants(): PlantSpecies[] | null {
  return cachedPlants;
}

export function loadPlants(): Promise<PlantSpecies[]> {
  if (cachedPlants) return Promise.resolve(cachedPlants);
  if (inflightPlants) return inflightPlants;

  inflightPlants = import('../../data/plants.json')
    .then((m) => {
      cachedPlants = m.default as PlantSpecies[];
      inflightPlants = null;
      return cachedPlants;
    })
    .catch((err) => {
      inflightPlants = null;
      throw err;
    });

  return inflightPlants;
}

export function prefetchPlants(): void {
  if (cachedPlants) return;
  loadPlants().catch(() => {
    // Ignore speculative prefetch errors
  });
}
