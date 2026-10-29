import { MongoClient, Db, Collection, ObjectId } from 'mongodb';

const uri = process.env.MONGODB_URI || 'mongodb+srv://abdullahalmaksud:REYaezyaUrfYEcOK@cluster0.3fem1za.mongodb.net/';
const dbName = process.env.MONGODB_DB || 'patil';

if (!uri) {
  throw new Error('Please define the MONGODB_URI environment variable in .env.local');
}

interface MongoCache {
  client: MongoClient | null;
  promise: Promise<MongoClient> | null;
}

declare global {
  var _mongoCache: MongoCache | undefined;
}

const cached: MongoCache = global._mongoCache || { client: null, promise: null };
if (!global._mongoCache) {
  global._mongoCache = cached;
}

export async function getMongoClient(): Promise<MongoClient> {
  if (cached.client) {
    return cached.client;
  }

  if (!cached.promise) {
    cached.promise = MongoClient.connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
  }

  try {
    cached.client = await cached.promise;
    return cached.client;
  } catch (e) {
    cached.promise = null;
    throw e;
  }
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  return client.db(dbName);
}

export async function getRecipesCol(): Promise<Collection> {
  const db = await getDb();
  return db.collection('recipes');
}

export async function getIngredientsCol(): Promise<Collection> {
  const db = await getDb();
  return db.collection('ingredients');
}

export async function getAiRecipesCol(): Promise<Collection> {
  const db = await getDb();
  return db.collection('ai_recipes');
}

export async function getSyncChangesCol(): Promise<Collection> {
  const db = await getDb();
  return db.collection('sync_changes');
}

/**
 * Record a mutation into sync_changes collection so mobile offline sync catches it
 */
export async function recordSyncChange(
  entityType: 'recipe' | 'ingredient',
  entityId: string,
  operation: 'create' | 'update' | 'delete',
  data?: any,
): Promise<void> {
  try {
    const db = await getDb();
    const seqCol = db.collection('sync_sequence');
    const changesCol = db.collection('sync_changes');

    const res = await seqCol.findOneAndUpdate(
      { _id: 'change_seq' as any },
      { $inc: { value: 1 } },
      { upsert: true, returnDocument: 'after' },
    );

    const seq = res?.value ?? Date.now();

    await changesCol.insertOne({
      seq,
      entityType,
      entityId,
      operation,
      data: data || null,
      timestamp: new Date(),
    });
  } catch (err) {
    console.warn('[recordSyncChange] Notice:', (err as Error).message);
  }
}

export function buildIdFilter(idOrSlug: string) {
  const conditions: any[] = [{ slug: idOrSlug }, { id: idOrSlug }];
  if (ObjectId.isValid(idOrSlug)) {
    conditions.push({ _id: new ObjectId(idOrSlug) });
  }
  return { $or: conditions };
}
