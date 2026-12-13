import fs from 'node:fs';
import path from 'node:path';
import Ajv from 'ajv';
import { CANONICAL_SPECIES_COUNT } from '../src/data/plantsLoader.ts';

const rootDir = process.cwd();
const schemaPath = path.join(rootDir, 'schemas', 'plant.schema.json');
const dataPath = path.join(rootDir, 'data', 'plants.json');
const rulesPath = path.join(rootDir, 'data', 'rules.json');

function main(): void {
  const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));
  const plants = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  const rules = JSON.parse(fs.readFileSync(rulesPath, 'utf-8'));

  const ajv = new Ajv({ allErrors: true, strict: false });
  const validate = ajv.compile(schema);
  const valid = validate(plants);

  let hasError = false;

  if (!valid) {
    hasError = true;
    console.error('Schema validation failed for data/plants.json:');
    for (const err of validate.errors ?? []) {
      console.error(`  - ${err.instancePath || '/'} ${err.message}`);
    }
  }

  // Check duplicate plant_ids and botanical names
  const seenIds = new Set<string>();
  const seenBotanical = new Set<string>();
  const forbiddenInvasives = ['prosopis juliflora', 'lantana camara'];

  for (const plant of plants as Array<{
    plant_id: string;
    botanical_name: string;
    thinai_suitability: string[];
    fence_layer: string;
  }>) {
    if (seenIds.has(plant.plant_id)) {
      hasError = true;
      console.error(`Duplicate plant_id detected: ${plant.plant_id}`);
    }
    seenIds.add(plant.plant_id);

    const normalizedBotanical = plant.botanical_name.trim().toLowerCase();
    if (seenBotanical.has(normalizedBotanical)) {
      hasError = true;
      console.error(`Duplicate botanical_name detected: ${plant.botanical_name}`);
    }
    seenBotanical.add(normalizedBotanical);

    if (forbiddenInvasives.some((inv) => normalizedBotanical.includes(inv))) {
      hasError = true;
      console.error(`Invasive species forbidden in dataset: ${plant.botanical_name}`);
    }
  }

  // Verify coverage across all 5 Thinai landscapes and all 3 fence layers
  const requiredThinais = ['Kurinji', 'Mullai', 'Marutham', 'Neithal', 'Paalai'];
  const requiredLayers = ['Outer_Layer', 'Core_Layer', 'Inner_Layer'];

  for (const thinai of requiredThinais) {
    const count = (plants as Array<{ thinai_suitability: string[] }>).filter((p) =>
      p.thinai_suitability.includes(thinai)
    ).length;
    if (count === 0) {
      hasError = true;
      console.error(`No plants found covering Thinai: ${thinai}`);
    }
  }

  for (const layer of requiredLayers) {
    const count = (plants as Array<{ fence_layer: string }>).filter(
      (p) => p.fence_layer === layer
    ).length;
    if (count === 0) {
      hasError = true;
      console.error(`No plants found covering FenceLayer: ${layer}`);
    }
  }

  if (!rules.thinais || Object.keys(rules.thinais).length !== 5) {
    hasError = true;
    console.error('data/rules.json must define metadata for all 5 Thinais.');
  }

  if (plants.length !== CANONICAL_SPECIES_COUNT) {
    hasError = true;
    console.error(
      `CANONICAL_SPECIES_COUNT (${CANONICAL_SPECIES_COUNT}) does not match data/plants.json length (${plants.length}).`
    );
  }

  if (hasError) {
    process.exit(1);
  }

  console.log(
    `Validation passed: ${plants.length} verified species, 0 schema errors, 0 duplicate IDs, all 5 Thinais and 3 layers covered.`
  );
}

main();
