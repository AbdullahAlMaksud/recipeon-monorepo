import {
  getDatabase,
  ingredientsRepository,
  recipesRepository,
  syncMetadataRepository,
  type AppConfigData,
  type BundleIngredientDto,
  type BundleRecipeDto,
  type BundleResponseData,
  type LocalIngredient,
  type LocalRecipe,
  type LocalRecipeIngredient,
  type V2BootstrapData,
  type V2ChangesData,
  type V2IngredientDto,
  type V2RecipeDto,
} from '@/db';
import { apiClient, ApiError } from './api-client';
import { imageService, setDynamicImageBaseUrl } from './image.service';
import { ratingsService } from './ratings.service';

export type SyncState = 'idle' | 'syncing' | 'error' | 'success';

export interface SyncStatusInfo {
  state: SyncState;
  lastSyncAt: string | null;
  error: string | null;
  isBootstrapComplete: boolean;
  isStatusLoaded: boolean;
  progress: number;
  stage: 'checking' | 'downloading' | 'saving' | 'completed' | 'failed' | 'idle';
  message: string | null;
  showModal: boolean;
}

type SyncListener = (status: SyncStatusInfo) => void;

/**
 * Normalizes an image reference from the server into a standard relative image key.
 * Strips remote base URL if present to preserve the relative key rule in SQLite.
 */
export function extractImageKey(imageOrUrl: unknown): string | undefined {
  if (typeof imageOrUrl !== 'string' || !imageOrUrl.trim()) return undefined;
  const trimmed = imageOrUrl.trim();

  // If already relative
  if (trimmed.startsWith('/image/') || trimmed.startsWith('image/')) {
    return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  }

  // If it's a full GitHub URL pointing to our assets
  const match = trimmed.match(/\/image\/[a-zA-Z0-9_\-\/]+(\.(png|jpg|jpeg|webp|svg))?/i);
  if (match) {
    return match[0];
  }

  return trimmed;
}

/**
 * Map V2 Recipe DTO to Local SQLite recipe model
 */
export function mapV2RecipeToLocal(dto: V2RecipeDto): {
  recipe: LocalRecipe;
  ingredients: LocalRecipeIngredient[];
} {
  const id = String(dto.id || dto.slug || dto._id || dto.recipeId || '');
  const slug = String(dto.slug || dto.id || dto._id || dto.recipeId || id);
  const isAi = dto.sourceType === 'ai' || dto.source === 'ai' || id.startsWith('ai-');
  const imageKey = extractImageKey(dto.image || dto.imageUrl || dto.coverImage);

  const coverList: string[] = Array.isArray(dto.coverImages)
    ? dto.coverImages.map((c) => extractImageKey(c) || c)
    : imageKey
      ? [imageKey]
      : [];

  const recipe: LocalRecipe = {
    id,
    slug,
    nameBn: dto.nameBn,
    nameEn: dto.nameEn || undefined,
    descriptionBn: dto.descriptionBn || dto.description || '',
    cookTimeMin: Number(dto.cookTimeMin || dto.time) || 30,
    servings: Number(dto.servings) || 2,
    difficulty: dto.difficulty || 'medium',
    sourceType: isAi ? 'ai' : 'manual',
    isVerified: Boolean(dto.isVerified),
    averageRating: Number(dto.averageRating) || 0,
    ratingCount: Number(dto.ratingCount) || 0,
    image: imageKey,
    coverImages: coverList,
    stepsBn: Array.isArray(dto.stepsBn) ? dto.stepsBn : Array.isArray(dto.steps) ? dto.steps : [],
    tipsBn: dto.tipsBn || dto.tips || undefined,
    videoUrl: dto.videoUrl || undefined,
    nutrition: dto.nutrition,
    createdAt: dto.createdAt || new Date().toISOString(),
    updatedAt: dto.updatedAt || new Date().toISOString(),
    deletedAt: dto.deletedAt || null,
  };

  const ingredients: LocalRecipeIngredient[] = Array.isArray(dto.ingredients)
    ? dto.ingredients.map((ing) => ({
        recipeId: id,
        ingredientId: String(ing.ingredientId || ing.ingredientSlug || ''),
        qtyBn: ing.qtyBn || '',
        optional: Boolean(ing.optional),
        staple: Boolean(ing.staple),
      }))
    : [];

  return { recipe, ingredients };
}

/**
 * Map V2 Ingredient DTO to Local SQLite ingredient model
 */
export function mapV2IngredientToLocal(dto: V2IngredientDto): LocalIngredient {
  const id = String(dto.id || dto.slug || dto._id || '');
  const slug = String(dto.slug || dto.id || dto._id || id);
  const imageKey = extractImageKey(dto.image || dto.imageUrl);

  return {
    id,
    slug,
    nameBn: dto.nameBn,
    nameEn: dto.nameEn || '',
    category: dto.category,
    image: imageKey,
    emoji: dto.emoji || undefined,
    staple: Boolean(dto.staple),
    createdAt: dto.createdAt || new Date().toISOString(),
    updatedAt: dto.updatedAt || new Date().toISOString(),
    deletedAt: dto.deletedAt || null,
  };
}

/**
 * Map Bundle Recipe DTO to Local SQLite recipe model
 */
export function mapBundleRecipeToLocal(dto: BundleRecipeDto): {
  recipe: LocalRecipe;
  ingredients: LocalRecipeIngredient[];
} {
  const id = String(dto.slug || dto.id || '');
  const slug = String(dto.slug || dto.id || id);
  const imageKey = extractImageKey(dto.image) || undefined;

  const coverList: string[] = Array.isArray(dto.coverImages)
    ? dto.coverImages.map((c) => extractImageKey(c) || c)
    : imageKey
      ? [imageKey]
      : [];

  const recipe: LocalRecipe = {
    id,
    slug,
    nameBn: dto.nameBn,
    nameEn: dto.nameEn || undefined,
    descriptionBn: dto.descriptionBn || '',
    cookTimeMin: Number(dto.cookTimeMin) || 30,
    servings: Number(dto.servings) || 2,
    difficulty: dto.difficulty || 'medium',
    sourceType: dto.sourceType === 'ai' ? 'ai' : 'manual',
    isVerified: Boolean(dto.isVerified),
    averageRating: Number(dto.averageRating) || 0,
    ratingCount: Number(dto.ratingCount) || 0,
    image: imageKey,
    coverImages: coverList,
    stepsBn: Array.isArray(dto.stepsBn) ? dto.stepsBn : [],
    tipsBn: dto.tipsBn || undefined,
    videoUrl: dto.videoUrl || undefined,
    nutrition: dto.nutrition,
    createdAt: dto.updatedAt || new Date().toISOString(),
    updatedAt: dto.updatedAt || new Date().toISOString(),
    deletedAt: dto.deletedAt || null,
  };

  const ingredients: LocalRecipeIngredient[] = Array.isArray(dto.ingredientRefs)
    ? dto.ingredientRefs.map((ref) => ({
        recipeId: id,
        ingredientId: String(ref.ingredientId),
        qtyBn: ref.qtyBn || '',
        optional: Boolean(ref.optional),
        staple: Boolean(ref.staple),
      }))
    : [];

  return { recipe, ingredients };
}

/**
 * Map Bundle Ingredient DTO to Local SQLite ingredient model
 */
export function mapBundleIngredientToLocal(dto: BundleIngredientDto): LocalIngredient {
  const id = String(dto.slug || dto.id || '');
  const slug = String(dto.slug || dto.id || id);
  const imageKey = extractImageKey(dto.image) || undefined;

  return {
    id,
    slug,
    nameBn: dto.nameBn,
    nameEn: dto.nameEn || '',
    category: dto.category,
    image: imageKey,
    staple: Boolean(dto.staple),
    createdAt: dto.updatedAt || new Date().toISOString(),
    updatedAt: dto.updatedAt || new Date().toISOString(),
    deletedAt: dto.deletedAt || null,
  };
}

export class SyncService {
  private isSyncing = false;
  private lastSyncTimestamp = 0;
  private minIntervalMs = 30_000; // 30s throttling for automatic triggers
  private activeSyncPromise: Promise<{ success: boolean; changesCount?: number }> | null = null;
  private currentStatus: SyncStatusInfo = {
    state: 'idle',
    lastSyncAt: null,
    error: null,
    isBootstrapComplete: false,
    isStatusLoaded: false,
    progress: 0,
    stage: 'idle',
    message: null,
    showModal: false,
  };
  private listeners = new Set<SyncListener>();

  constructor() {
    // Read persisted state into memory on initialization
    this.refreshPersistedStatus().catch(() => {});
  }

  subscribe(listener: SyncListener): () => void {
    this.listeners.add(listener);
    listener(this.currentStatus);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(update: Partial<SyncStatusInfo>): void {
    this.currentStatus = { ...this.currentStatus, ...update };
    for (const listener of this.listeners) {
      try {
        listener(this.currentStatus);
      } catch {
        // Safe notification
      }
    }
  }

  async refreshPersistedStatus(): Promise<SyncStatusInfo> {
    try {
      const meta = await syncMetadataRepository.getMetadata();
      this.notify({
        lastSyncAt: meta.lastSyncAt,
        isBootstrapComplete: meta.bootstrapComplete,
        isStatusLoaded: true,
      });
    } catch {
      this.notify({
        isStatusLoaded: true,
      });
    }
    return this.currentStatus;
  }

  getStatus(): SyncStatusInfo {
    return this.currentStatus;
  }

  openProgressModal(): void {
    this.notify({ showModal: true });
  }

  closeProgressModal(): void {
    this.notify({ showModal: false });
  }

  /**
   * Fast network / API ping check to test connectivity before triggering sync.
   * Includes retries and sufficient timeout to handle Vercel cold starts.
   */
  async checkApiHealth(retries = 2, timeoutMs = 8000): Promise<boolean> {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const res = await apiClient.get<{ ok?: boolean; status?: string }>('/health', { timeoutMs });
        const data = res?.data;
        if (data && (data.ok === true || data.status === 'ok' || typeof data === 'object')) {
          return true;
        }
      } catch (err) {
        if (__DEV__) {
          console.log(`[sync.service] Health check attempt ${attempt}/${retries} failed:`, err);
        }
        if (attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, 800));
        }
      }
    }
    return false;
  }

  /**
   * Daily Scheduled Sync: Checks if 24 hours have elapsed since last sync.
   * If online, runs silent incremental update to keep recipes and ingredients fresh.
   */
  async checkAndRunDailySync(): Promise<boolean> {
    try {
      const meta = await syncMetadataRepository.getMetadata();
      if (!meta.bootstrapComplete) return false;

      const lastSync = meta.lastSyncAt ? new Date(meta.lastSyncAt).getTime() : 0;
      const now = Date.now();
      const ONE_DAY_MS = 24 * 60 * 60 * 1000;

      if (now - lastSync >= ONE_DAY_MS) {
        const isOnline = await this.checkApiHealth(2, 6000);
        if (isOnline) {
          if (__DEV__) {
            console.log('[sync.service] Scheduled daily sync triggered (24h elapsed since last sync)');
          }
          const res = await this.sync({ force: true, full: false, showModal: false });
          return res.success;
        }
      }
    } catch (err) {
      if (__DEV__) {
        console.warn('[sync.service] Daily sync check error:', err);
      }
    }
    return false;
  }

  /**
   * Main synchronization entry point.
   * Runs bootstrap on fresh installations or when cursor expired;
   * otherwise runs incremental change feed.
   */
  async sync(options?: {
    force?: boolean;
    full?: boolean;
    showModal?: boolean;
  }): Promise<{ success: boolean; changesCount?: number }> {
    const now = Date.now();
    if (!options?.force && now - this.lastSyncTimestamp < this.minIntervalMs) {
      if (__DEV__) {
        console.log('[sync.service] Sync call throttled (under 30s since last run)');
      }
      return { success: true };
    }

    if (this.isSyncing && this.activeSyncPromise) {
      if (__DEV__) {
        console.log('[sync.service] Sync already in progress, awaiting active sync operation');
      }
      if (options?.showModal) {
        this.openProgressModal();
      }
      return this.activeSyncPromise;
    }

    this.isSyncing = true;
    if (options?.showModal) {
      this.openProgressModal();
    }
    this.notify({
      state: 'syncing',
      stage: 'checking',
      progress: 5,
      error: null,
      message: 'অনলাইন সার্ভারের সাথে সংযোগ স্থাপন করা হচ্ছে...',
      ...(options?.showModal != null ? { showModal: options.showModal } : {}),
    });

    this.activeSyncPromise = (async () => {
      try {
        const meta = await syncMetadataRepository.getMetadata();
        const isIncremental =
          !options?.full &&
          meta.bootstrapComplete &&
          Boolean(meta.lastUpdatedSince || meta.lastCursor);

        try {
          await this.runBundle(isIncremental);
        } catch (bundleErr) {
          if (__DEV__) {
            console.warn('[sync.service] Bundle sync attempt encountered error, attempting fallback:', bundleErr);
          }
          if (options?.full || !meta.bootstrapComplete || !meta.lastCursor) {
            await this.runBootstrap();
          } else {
            await this.runIncrementalSync(meta.lastCursor);
          }
        }

        // Sync any pending offline ratings
        await ratingsService.syncPendingRatings().catch(() => {});

        this.lastSyncTimestamp = Date.now();
        const updatedMeta = await syncMetadataRepository.getMetadata();
        this.notify({
          state: 'success',
          stage: 'completed',
          progress: 100,
          message: 'সিঙ্ক সফলভাবে সম্পন্ন হয়েছে!',
          lastSyncAt: updatedMeta.lastSyncAt,
          isBootstrapComplete: updatedMeta.bootstrapComplete,
          error: null,
        });
        return { success: true };
      } catch (err) {
        const errorMsg = (err as Error).message || 'সিঙ্ক্রোনাইজেশনে সমস্যা হয়েছে।';
        console.error('[sync.service] Sync failed:', err);
        this.notify({
          state: 'error',
          stage: 'failed',
          progress: 0,
          error: errorMsg,
          message: errorMsg,
        });
        return { success: false };
      } finally {
        this.isSyncing = false;
        this.activeSyncPromise = null;
      }
    })();

    return this.activeSyncPromise;
  }

  /**
   * Unified Single-Request Bundle Sync (Phase 2.3)
   * Fetches /config then /sync/bundle in a single gzip request,
   * applying batch upserts and tombstones in a single SQLite transaction.
   */
  async runBundle(isIncremental = false): Promise<void> {
    const db = await getDatabase();

    // Step 1: Fetch config (imageBaseUrl, schemaVersion)
    this.notify({ progress: 5, stage: 'checking', message: 'সার্ভার কনফিগ নেওয়া হচ্ছে...' });
    let imageBaseUrl: string | undefined;
    let schemaVersion = 2;

    try {
      const configRes = await apiClient.get<{ success: boolean; data: AppConfigData }>('/api/v2/config');
      if (configRes.data?.success && configRes.data.data) {
        imageBaseUrl = configRes.data.data.imageBaseUrl;
        schemaVersion = configRes.data.data.schemaVersion;
      }
    } catch (err) {
      if (__DEV__) {
        console.warn('[sync.service] Config fetch non-fatal notice:', err);
      }
    }

    if (imageBaseUrl) {
      setDynamicImageBaseUrl(imageBaseUrl);
      await syncMetadataRepository.updateImageBaseUrl(imageBaseUrl, db);
    }

    // Step 2: Check schemaVersion — if changed, force full re-sync
    const meta = await syncMetadataRepository.getMetadata(db);
    const needsFullSync =
      !isIncremental ||
      !meta.bootstrapComplete ||
      schemaVersion !== meta.schemaVersion ||
      !meta.lastUpdatedSince;

    const url = needsFullSync
      ? '/api/v2/sync/bundle'
      : `/api/v2/sync/bundle?updatedSince=${encodeURIComponent(meta.lastUpdatedSince!)}`;

    // Step 3: Download bundle
    this.notify({ progress: 20, stage: 'downloading', message: 'রেসিপি ও উপকরণ ডাউনলোড হচ্ছে...' });
    const res = await apiClient.get<{ success: boolean; data: BundleResponseData }>(url, {
      timeoutMs: 60000,
    });

    if (!res.data?.success || !res.data.data) {
      throw new Error('সার্ভার থেকে সঠিক বান্ডল ডেটা পাওয়া যায়নি');
    }

    const { recipes, ingredients, deletedRecipeIds, deletedIngredientIds, metadata } = res.data.data;

    // Step 4: Batch upsert in SQLite
    this.notify({
      progress: 70,
      stage: 'saving',
      message: `${ingredients.length}টি উপকরণ সংরক্ষণ হচ্ছে...`,
    });

    if (ingredients.length > 0) {
      await ingredientsRepository.batchUpsertIngredients(
        ingredients.map(mapBundleIngredientToLocal),
        db,
      );
    }

    this.notify({
      progress: 85,
      stage: 'saving',
      message: `${recipes.length}টি রেসিপি সংরক্ষণ হচ্ছে...`,
    });

    if (recipes.length > 0) {
      await recipesRepository.batchUpsertRecipes(
        recipes.map(mapBundleRecipeToLocal),
        db,
      );
    }

    // Apply tombstones
    if (Array.isArray(deletedRecipeIds)) {
      for (const id of deletedRecipeIds) {
        await recipesRepository.deleteRecipe(id, db);
      }
    }
    if (Array.isArray(deletedIngredientIds)) {
      for (const id of deletedIngredientIds) {
        await ingredientsRepository.deleteIngredient(id, db);
      }
    }

    // Save sync metadata
    await syncMetadataRepository.markBootstrapComplete(
      {
        lastUpdatedSince: metadata.serverTime,
        schemaVersion: metadata.schemaVersion,
      },
      undefined,
      db,
    );

    // Step 5: Background image pre-cache
    const imageKeys = ingredients
      .map((i) => i.image)
      .filter((k): k is string => Boolean(k));
    if (imageKeys.length > 0) {
      imageService.cachePriorityIngredients(imageKeys).catch(() => {});
    }
  }

  /**
   * Initial Bootstrap: Fetches paginated full dataset and saves to SQLite transactionally.
   */
  async runBootstrap(): Promise<void> {
    const db = await getDatabase();
    let currentPage = 1;
    let isComplete = false;
    let latestCursor: string | null = null;
    let serverMetadata: any = null;

    const recipeMap = new Map<string, { recipe: LocalRecipe; ingredients: LocalRecipeIngredient[] }>();
    const ingredientMap = new Map<string, LocalIngredient>();
    const ingredientImageKeys: string[] = [];

    // 1. Fetch bootstrap dataset in high-capacity chunks (limit=100)
    while (!isComplete) {
      const endpoint = `/api/v2/sync/bootstrap?page=${currentPage}&limit=100`;

      let res: { data: { success: boolean; data: V2BootstrapData } } | null = null;
      let lastErr: any = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          res = await apiClient.get<{ success: boolean; data: V2BootstrapData }>(
            endpoint,
            { timeoutMs: 30000 },
          );
          if (res?.data?.success && res.data.data) {
            break;
          }
        } catch (err) {
          lastErr = err;
          if (__DEV__) {
            console.warn(`[sync.service] Bootstrap page ${currentPage} attempt ${attempt} failed:`, err);
          }
          if (attempt < 3) {
            await new Promise((r) => setTimeout(r, 1000 * attempt));
          }
        }
      }

      if (!res?.data?.success || !res.data.data) {
        throw new Error(
          (lastErr as Error)?.message || 'Invalid bootstrap response received from server',
        );
      }

      const { recipes, ingredients, recipeIngredients, metadata } = res.data.data;

      if (!metadata || !metadata.cursor) {
        throw new Error('Bootstrap metadata or cursor missing from server response');
      }

      latestCursor = metadata.cursor;
      serverMetadata = metadata;

      // Map and deduplicate recipes
      for (const r of recipes || []) {
        if (r && (r.id || r.slug || r._id)) {
          const mapped = mapV2RecipeToLocal(r);
          recipeMap.set(mapped.recipe.id, mapped);
        }
      }

      // Map and deduplicate ingredients
      for (const ing of ingredients || []) {
        if (ing && (ing.id || ing.slug || ing._id)) {
          const mapped = mapV2IngredientToLocal(ing);
          ingredientMap.set(mapped.id, mapped);
          if (mapped.image) {
            ingredientImageKeys.push(mapped.image);
          }
        }
      }

      // Merge direct recipeIngredients relations if returned
      if (Array.isArray(recipeIngredients)) {
        for (const rel of recipeIngredients) {
          const recipeItem = recipeMap.get(rel.recipeId);
          if (recipeItem) {
            const exists = recipeItem.ingredients.some(
              (i) => i.ingredientId === rel.ingredientId,
            );
            if (!exists) {
              recipeItem.ingredients.push({
                recipeId: rel.recipeId,
                ingredientId: rel.ingredientId,
                qtyBn: rel.qtyBn || '',
                optional: Boolean(rel.optional),
                staple: Boolean(rel.staple),
              });
            }
          }
        }
      }

      const totalPages = (metadata as any)?.pagination?.totalPages || 1;
      const downloadPct = Math.min(70, Math.round(15 + (currentPage / totalPages) * 55));
      this.notify({
        progress: downloadPct,
        stage: 'downloading',
        message: `রেসিপি ও উপকরণ ডাউনলোড হচ্ছে (${recipeMap.size}টি রেসিপি)...`,
      });

      if (metadata.isComplete || !metadata.nextPage) {
        isComplete = true;
      } else {
        currentPage = metadata.nextPage;
      }
    }

    const accumulatedRecipes = Array.from(recipeMap.values());
    const accumulatedIngredients = Array.from(ingredientMap.values());

    if (!latestCursor || (accumulatedRecipes.length === 0 && accumulatedIngredients.length === 0)) {
      throw new Error('Bootstrap completed with empty dataset');
    }

    // 2. Commit all data safely and fast into SQLite
    this.notify({
      progress: 78,
      stage: 'saving',
      message: `লোকাল ডেটাবেজে ${accumulatedIngredients.length}টি উপকরণ সংরক্ষণ হচ্ছে...`,
    });
    await ingredientsRepository.batchUpsertIngredients(accumulatedIngredients, db);

    this.notify({
      progress: 88,
      stage: 'saving',
      message: `লোকাল ডেটাবেজে ${accumulatedRecipes.length}টি রেসিপি সংরক্ষণ হচ্ছে...`,
    });
    await recipesRepository.batchUpsertRecipes(accumulatedRecipes, db);

    this.notify({
      progress: 96,
      stage: 'saving',
      message: 'সিঙ্ক চূড়ান্ত করা হচ্ছে...',
    });
    await syncMetadataRepository.markBootstrapComplete(latestCursor!, serverMetadata, db);

    this.notify({
      progress: 100,
      stage: 'completed',
      message: 'সিঙ্ক সফলভাবে সম্পন্ন হয়েছে!',
    });

    if (__DEV__) {
      console.log(
        `[sync.service] Bootstrap complete: ${accumulatedRecipes.length} recipes, ${accumulatedIngredients.length} ingredients`,
      );
    }

    // 3. Pre-cache priority ingredient images in the background
    if (ingredientImageKeys.length > 0) {
      imageService.cachePriorityIngredients(ingredientImageKeys).catch((err) => {
        if (__DEV__) {
          console.warn('[sync.service] Background image pre-caching non-fatal error:', err);
        }
      });
    }
  }

  /**
   * Incremental Sync: Fetches changes since last committed cursor and applies upserts/deletions.
   */
  async runIncrementalSync(cursor: string): Promise<void> {
    const db = await getDatabase();
    let currentCursor = cursor;
    let hasMore = true;

    this.notify({
      progress: 25,
      stage: 'checking',
      message: 'নতুন রেসিপির আপডেট পরীক্ষা করা হচ্ছে...',
    });

    while (hasMore) {
      let res: { data: { success: boolean; data?: V2ChangesData } };

      try {
        res = await apiClient.get<{ success: boolean; data: V2ChangesData }>(
          `/api/v2/sync/changes?cursor=${encodeURIComponent(currentCursor)}&limit=50`,
          { timeoutMs: 12000 },
        );
      } catch (err) {
        // Check for 410 Gone / cursor_expired
        if (err instanceof ApiError && (err.status === 410 || err.code === 'cursor_expired')) {
          if (__DEV__) {
            console.warn('[sync.service] Cursor expired (410 Gone). Performing safe full resync...');
          }
          await syncMetadataRepository.resetSync(db);
          await this.runBootstrap();
          return;
        }
        throw err;
      }

      if (!res.data?.success || !res.data.data) {
        throw new Error('Invalid changes feed response');
      }

      const { changes, nextCursor, hasMore: serverHasMore } = res.data.data;

      // Apply changes within transaction
      if (changes && changes.length > 0) {
        await db.withTransactionAsync(async () => {
          for (const change of changes) {
            const { entityType, entityId, operation, data } = change;

            if (entityType === 'recipe') {
              if (operation === 'delete') {
                await recipesRepository.deleteRecipe(entityId, db);
              } else {
                // Upsert: check if full recipe or partial update
                const existing = await recipesRepository.getRecipeById(entityId, db);
                if (existing) {
                  const updated: LocalRecipe = {
                    ...existing,
                    averageRating: data.averageRating != null ? Number(data.averageRating) : existing.averageRating,
                    ratingCount: data.ratingCount != null ? Number(data.ratingCount) : existing.ratingCount,
                    isVerified: data.isVerified != null ? Boolean(data.isVerified) : existing.isVerified,
                    sourceType: data.sourceType || existing.sourceType,
                    updatedAt: data.updatedAt || new Date().toISOString(),
                    deletedAt: null,
                  };
                  await recipesRepository.upsertRecipe(updated, existing.ingredients, db);
                } else if (data.nameBn) {
                  // Full recipe creation
                  const mapped = mapV2RecipeToLocal(data as V2RecipeDto);
                  await recipesRepository.upsertRecipe(mapped.recipe, mapped.ingredients, db);
                }
              }
            } else if (entityType === 'ingredient') {
              if (operation === 'delete') {
                await ingredientsRepository.deleteIngredient(entityId, db);
              } else {
                const existing = await ingredientsRepository.getIngredientById(entityId, db);
                if (existing) {
                  const updated: LocalIngredient = {
                    ...existing,
                    nameBn: data.nameBn || existing.nameBn,
                    nameEn: data.nameEn || existing.nameEn,
                    category: data.category || existing.category,
                    image: extractImageKey(data.image || data.imageUrl) || existing.image,
                    emoji: data.emoji || existing.emoji,
                    staple: data.staple != null ? Boolean(data.staple) : existing.staple,
                    updatedAt: data.updatedAt || new Date().toISOString(),
                    deletedAt: null,
                  };
                  await ingredientsRepository.upsertIngredient(updated, db);
                } else if (data.nameBn && data.category) {
                  const mapped = mapV2IngredientToLocal(data as V2IngredientDto);
                  await ingredientsRepository.upsertIngredient(mapped, db);
                }
              }
            }
          }

          // Advance cursor in SQLite only after changes are successfully committed
          await syncMetadataRepository.updateCursor(nextCursor, db);
        });
      } else {
        // Advance cursor even if empty changes page
        await syncMetadataRepository.updateCursor(nextCursor, db);
      }

      currentCursor = nextCursor;
      hasMore = Boolean(serverHasMore);
    }
  }
}

export const syncService = new SyncService();
