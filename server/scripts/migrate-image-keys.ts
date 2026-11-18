import { connectDb, getDb } from '../src/db';
import { deriveImageKey } from '../src/modules/v2/utils/image';
import type { Collection } from 'mongodb';

export async function migrateRecipes(col: Collection): Promise<number> {
  const cursor = col.find({});
  let count = 0;

  for await (const doc of cursor) {
    const slug = doc.slug || doc.id || doc.recipeId || String(doc._id);
    const cover = (Array.isArray(doc.coverImages) && doc.coverImages[0]) || doc.image || '';

    const imageKey = deriveImageKey(doc.image || cover, slug, 'recipe') || null;

    const coverKeys: string[] = Array.isArray(doc.coverImages) && doc.coverImages.length > 0
      ? doc.coverImages.map((c: any) => deriveImageKey(c, slug, 'recipe') || c).filter((c: any) => Boolean(c) && !String(c).includes('/OWNER/'))
      : imageKey ? [imageKey] : [];

    const cleanIngredients = (doc.ingredients || []).map((i: any) => ({
      ingredientId: i.ingredientId || i.itemId || i.ingredientSlug || '',
      qtyBn: i.qtyBn || '',
      optional: Boolean(i.optional),
      staple: Boolean(i.staple),
    }));

    await col.updateOne(
      { _id: doc._id },
      {
        $set: {
          image: imageKey,
          coverImages: coverKeys,
          ingredients: cleanIngredients,
          updatedAt: doc.updatedAt || new Date(),
        },
        $unset: {
          imageUrl: '',
          coverImage: '',
        },
      },
    );
    count++;
  }

  return count;
}

export async function migrateIngredients(col: Collection): Promise<number> {
  const cursor = col.find({});
  let count = 0;

  for await (const doc of cursor) {
    const slug = doc.slug || doc.id || String(doc._id);
    const rawImage = doc.image || '';
    const imageKey = deriveImageKey(rawImage, slug, doc.category) || (rawImage && !rawImage.includes('/OWNER/') ? rawImage : null);

    await col.updateOne(
      { _id: doc._id },
      {
        $set: {
          image: imageKey,
          updatedAt: doc.updatedAt || new Date(),
        },
        $unset: {
          imageUrl: '',
        },
      },
    );
    count++;
  }

  return count;
}

export async function runMigration() {
  console.log('[migrate-image-keys] Connecting to MongoDB...');
  const db = await connectDb();
  if (!db) {
    console.warn('[migrate-image-keys] MongoDB connection failed or not configured. Migration aborted.');
    return;
  }

  console.log('[migrate-image-keys] Migrating recipes collection...');
  const recipesCol = db.collection('recipes');
  const recipesCount = await migrateRecipes(recipesCol);
  console.log(`[migrate-image-keys] Successfully migrated ${recipesCount} recipes to key-only structure.`);

  console.log('[migrate-image-keys] Migrating ingredients collection...');
  const ingredientsCol = db.collection('ingredients');
  const ingredientsCount = await migrateIngredients(ingredientsCol);
  console.log(`[migrate-image-keys] Successfully migrated ${ingredientsCount} ingredients to key-only structure.`);

  console.log('[migrate-image-keys] Migration completed successfully.');
}

if (process.argv[1] && process.argv[1].endsWith('migrate-image-keys.ts')) {
  runMigration()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[migrate-image-keys] Migration error:', err);
      process.exit(1);
    });
}

