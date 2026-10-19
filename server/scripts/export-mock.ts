/**
 * Writes the curated catalog to the app as JSON, so the app's offline "mock" mode
 * uses exactly the same ingredients and recipes as the server.
 *
 *   npm run export-mock
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INGREDIENTS } from '../src/data/ingredients';
import { RECIPES } from '../src/data/recipes';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '../../app/src/mock/catalog.json');

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ ingredients: INGREDIENTS, recipes: RECIPES }, null, 2) + '\n');
console.log(`Wrote ${INGREDIENTS.length} ingredients and ${RECIPES.length} recipes to ${out}`);
