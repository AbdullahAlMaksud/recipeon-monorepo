import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDb, getIngredientsCollection, getRecipesCollection, getAiRecipesCollection } from '../src/db';

const here = dirname(fileURLToPath(import.meta.url));
const ingredientsPath = resolve(here, '../../app/src/data/ingredients.json');
const recipesPath = resolve(here, '../../app/src/data/recipes.json');
const catalogPath = resolve(here, '../../app/src/data/catalog.json');

export async function seedDatabase(force = false): Promise<void> {
  const db = await connectDb();
  if (!db) {
    console.error('[seed] MongoDB connection failed or MONGODB_URI is not set. Check server/.env.');
    return;
  }

  const ingCol = getIngredientsCollection()!;
  const recCol = getRecipesCollection()!;
  const aiCol = getAiRecipesCollection()!;

  const existingIngCount = await ingCol.countDocuments();
  const existingRecCount = await recCol.countDocuments();

  if (!force && existingIngCount > 0 && existingRecCount > 0) {
    console.log(`[seed] MongoDB database already contains data:`);
    console.log(`  - "ingredients" collection: ${existingIngCount} items`);
    console.log(`  - "recipes" collection: ${existingRecCount} items`);
    console.log(`  (To overwrite with fresh data, run: npm run seed -- --force)`);
    return;
  }

  // 1. Seed ingredients from ingredients.json
  let ingredientsList: any[] = [];
  if (existsSync(ingredientsPath)) {
    console.log(`[seed] Reading ingredients from: ${ingredientsPath}`);
    const raw = readFileSync(ingredientsPath, 'utf-8');
    const parsed = JSON.parse(raw);
    ingredientsList = Array.isArray(parsed) ? parsed : parsed.ingredients || [];
  } else if (existsSync(catalogPath)) {
    const raw = readFileSync(catalogPath, 'utf-8');
    ingredientsList = JSON.parse(raw).ingredients || [];
  }

  if (ingredientsList.length > 0) {
    if (force || existingIngCount === 0) {
      if (force && existingIngCount > 0) {
        await ingCol.deleteMany({});
        console.log(`[seed] Cleared old ingredients collection.`);
      }
      console.log(`[seed] Inserting ${ingredientsList.length} items into "ingredients" collection...`);
      await ingCol.insertMany(ingredientsList);
      try {
        await ingCol.createIndex({ slug: 1 }, { unique: false });
        await ingCol.createIndex({ category: 1 });
      } catch {}
      console.log(`[seed] ✓ Successfully saved ${ingredientsList.length} items to "ingredients" collection.`);
    }
  }

  // 2. Seed recipes from recipes.json
  let recipesList: any[] = [];
  if (existsSync(recipesPath)) {
    console.log(`[seed] Reading recipes from: ${recipesPath}`);
    const raw = readFileSync(recipesPath, 'utf-8');
    const parsed = JSON.parse(raw);
    recipesList = Array.isArray(parsed) ? parsed : parsed.recipes || [];
  } else if (existsSync(catalogPath)) {
    const raw = readFileSync(catalogPath, 'utf-8');
    recipesList = JSON.parse(raw).recipes || [];
  }

  if (recipesList.length > 0) {
    if (force || existingRecCount === 0) {
      if (force && existingRecCount > 0) {
        await recCol.deleteMany({});
        console.log(`[seed] Cleared old recipes collection.`);
      }
      console.log(`[seed] Inserting ${recipesList.length} items into "recipes" collection...`);
      await recCol.insertMany(recipesList);
      try {
        await recCol.createIndex({ slug: 1 }, { unique: false });
        await recCol.createIndex({ 'ingredients.ingredientSlug': 1 });
        await recCol.createIndex({ 'ingredients.itemId': 1 });
      } catch {}
      console.log(`[seed] ✓ Successfully saved ${recipesList.length} items to "recipes" collection.`);
    }
  }

  // 3. Ensure ai_recipes indexes
  try {
    await aiCol.createIndex({ recipeId: 1 }, { unique: true });
    await aiCol.createIndex({ createdAt: -1 });
  } catch {}

  console.log(`[seed] Database setup complete! Both collections are synced.`);
}

// If executed directly from CLI
if (process.argv[1] && process.argv[1].endsWith('seed-mongo.ts')) {
  const force = process.argv.includes('--force') || process.argv.includes('-f');
  seedDatabase(force)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[seed] Error during seed:', err);
      process.exit(1);
    });
}
