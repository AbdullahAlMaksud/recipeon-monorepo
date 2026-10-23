import { MongoClient, Db, Collection, type Document } from 'mongodb';

let client: MongoClient | null = null;
let db: Db | null = null;
let connectionAttempted = false;

export function isMongoConfigured(): boolean {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return false;
  // If the user hasn't replaced placeholder password yet
  if (uri.includes('<db_password>') || uri.includes('<password>')) return false;
  return true;
}

export async function connectDb(): Promise<Db | null> {
  if (db) return db;
  if (connectionAttempted) return null;

  if (!isMongoConfigured()) {
    console.log('[db] MONGODB_URI is empty or contains placeholder. Falling back to local data.');
    connectionAttempted = true;
    return null;
  }

  const uri = process.env.MONGODB_URI!.trim();
  const dbName = process.env.MONGODB_DB?.trim() || 'patil';

  try {
    console.log(`[db] Connecting to MongoDB database "${dbName}"...`);
    client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 4000,
      connectTimeoutMS: 5000,
    });
    await client.connect();
    db = client.db(dbName);
    connectionAttempted = true;
    console.log('[db] Successfully connected to MongoDB.');
    return db;
  } catch (err) {
    console.warn('[db] Failed to connect to MongoDB, falling back to local catalog:', (err as Error).message);
    connectionAttempted = true;
    db = null;
    return null;
  }
}

export function getDb(): Db | null {
  return db;
}

export function getIngredientsCollection(): Collection<Document> | null {
  return db ? db.collection('ingredients') : null;
}

export function getRecipesCollection(): Collection<Document> | null {
  return db ? db.collection('recipes') : null;
}

export function getAiRecipesCollection(): Collection<Document> | null {
  return db ? db.collection('ai_recipes') : null;
}

export interface SavedAiRecipeDoc {
  recipeId: string;
  nameBn: string;
  nameEn?: string;
  descriptionBn: string;
  cookTimeMin: number;
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  ingredients: Array<{
    nameBn: string;
    qtyBn: string;
    status: 'have' | 'missing' | 'staple';
    optional?: boolean;
  }>;
  stepsBn: string[];
  tipsBn?: string;
  videoUrl?: string;
  matchPercent?: number;
  missing?: string[];
  reasonBn?: string;
  selectedIngredients: string[];
  createdAt: Date;
}

export type AiRecipeSavedHook = (doc: SavedAiRecipeDoc) => void | Promise<void>;
const aiRecipeSavedHooks: AiRecipeSavedHook[] = [];

export function onAiRecipeSaved(hook: AiRecipeSavedHook): void {
  aiRecipeSavedHooks.push(hook);
}

export async function saveAiRecipes(
  aiRecipes: Array<{
    id: string;
    nameBn: string;
    nameEn?: string;
    descriptionBn: string;
    cookTimeMin: number;
    servings: number;
    difficulty: 'easy' | 'medium' | 'hard';
    ingredients: Array<{
      nameBn: string;
      qtyBn: string;
      status: 'have' | 'missing' | 'staple';
      optional?: boolean;
    }>;
    stepsBn: string[];
    tipsBn?: string;
    videoUrl?: string;
    matchPercent?: number;
    missing?: string[];
    reasonBn?: string;
  }>,
  selectedIngredients: string[],
): Promise<number> {
  if (!db) await connectDb();
  const col = getAiRecipesCollection();
  if (aiRecipes.length === 0) return 0;

  try {
    for (const r of aiRecipes) {
      const doc: SavedAiRecipeDoc = {
        recipeId: r.id,
        nameBn: r.nameBn,
        nameEn: r.nameEn,
        descriptionBn: r.descriptionBn,
        cookTimeMin: r.cookTimeMin,
        servings: r.servings,
        difficulty: r.difficulty,
        ingredients: r.ingredients,
        stepsBn: r.stepsBn,
        tipsBn: r.tipsBn,
        videoUrl: r.videoUrl,
        matchPercent: r.matchPercent,
        missing: r.missing,
        reasonBn: r.reasonBn,
        selectedIngredients,
        createdAt: new Date(),
      };

      if (col) {
        await col.updateOne(
          { recipeId: r.id },
          { $set: { ...doc, source: 'ai', isAi: true } },
          { upsert: true },
        );
      }

      for (const hook of aiRecipeSavedHooks) {
        try {
          await hook(doc);
        } catch (hookErr) {
          console.warn('[db] onAiRecipeSaved hook notice:', (hookErr as Error).message);
        }
      }
    }
    if (col) {
      console.log(`[db] Saved ${aiRecipes.length} AI recipe(s) to ai_recipes collection.`);
    }
    return aiRecipes.length;
  } catch (err) {
    console.warn('[db] Failed to save AI recipes to MongoDB:', (err as Error).message);
    return 0;
  }
}

