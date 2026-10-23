import AsyncStorage from '@react-native-async-storage/async-storage';
import { ratingsRepository, recipesRepository } from '@/db';
import { apiClient } from './api-client';

const INSTALLATION_ID_STORAGE_KEY = 'rannabanna_installation_id';

let cachedInstallationId: string | null = null;

/**
 * Generate a random RFC4122-compliant v4 UUID.
 */
function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Get or initialize the persistent device installation ID.
 * Generated once per installation and reused across all ratings.
 */
export async function getInstallationId(): Promise<string> {
  if (cachedInstallationId) {
    return cachedInstallationId;
  }

  try {
    const existing = await AsyncStorage.getItem(INSTALLATION_ID_STORAGE_KEY);
    if (existing && existing.trim().length >= 8) {
      cachedInstallationId = existing.trim();
      return cachedInstallationId;
    }

    const newId = generateUuid();
    await AsyncStorage.setItem(INSTALLATION_ID_STORAGE_KEY, newId);
    cachedInstallationId = newId;
    return cachedInstallationId;
  } catch (err) {
    console.warn('[ratings.service] Error accessing AsyncStorage for installationId:', err);
    if (!cachedInstallationId) {
      cachedInstallationId = generateUuid();
    }
    return cachedInstallationId;
  }
}

export interface RatingResponseData {
  recipeId: string;
  installationId: string;
  rating: number;
  averageRating: number;
  ratingCount: number;
  updatedAt: string;
}

export interface RatingSummaryData {
  recipeId: string;
  averageRating: number;
  ratingCount: number;
  myRating: number | null;
  userRating: number | null;
  updatedAt?: string;
}

export class RatingsService {
  /**
   * Submit or update a recipe rating (1-5).
   * Works online and queues safely offline if network is unavailable.
   */
  async rateRecipe(
    recipeId: string,
    rating: number,
    recipeMeta?: { nameBn?: string; sourceType?: string },
  ): Promise<{
    success: boolean;
    isPendingSync: boolean;
    averageRating: number;
    ratingCount: number;
    myRating: number;
    message?: string;
  }> {
    if (!recipeId || rating < 1 || rating > 5) {
      throw new Error('Rating must be an integer between 1 and 5');
    }

    const installationId = await getInstallationId();

    // 1. Get current local recipe data
    const localRecipe = await recipesRepository.getRecipeById(recipeId);
    let avg = localRecipe?.averageRating || 0;
    let count = localRecipe?.ratingCount || 0;

    // 2. Optimistically record rating in local SQLite as pending
    await ratingsRepository.saveRating({
      recipeId,
      installationId,
      rating,
      userRating: rating,
      averageRating: avg,
      ratingCount: count,
      isPendingSync: true,
      updatedAt: new Date().toISOString(),
    });

    // 3. Attempt to submit to server API
    try {
      const res = await apiClient.put<{ success: boolean; data: RatingResponseData }>(
        `/api/v2/recipes/${encodeURIComponent(recipeId)}/ratings/me`,
        {
          rating,
          installationId,
          nameBn: recipeMeta?.nameBn || localRecipe?.nameBn,
          sourceType: recipeMeta?.sourceType || (recipeId.startsWith('ai-') ? 'ai' : undefined),
        },
        {
          headers: {
            'x-installation-id': installationId,
          },
          timeoutMs: 8000,
        },
      );

      if (res.data?.success && res.data.data) {
        const data = res.data.data;
        avg = data.averageRating;
        count = data.ratingCount;

        // Mark as synced and persist server-calculated aggregates in SQLite
        await ratingsRepository.markRatingSynced(recipeId, installationId, {
          averageRating: avg,
          ratingCount: count,
        });
        await recipesRepository.updateRatingAggregate(recipeId, avg, count);

        return {
          success: true,
          isPendingSync: false,
          averageRating: avg,
          ratingCount: count,
          myRating: rating,
          message: 'আপনার রেটিং সংরক্ষিত হয়েছে!',
        };
      }
    } catch (err: any) {
      // Offline or network error: record remains in SQLite with isPendingSync = true
      if (__DEV__) {
        console.log('[ratings.service] Network rating submission failed; retained offline:', err?.message);
      }
    }

    return {
      success: true,
      isPendingSync: true,
      averageRating: avg,
      ratingCount: count,
      myRating: rating,
      message: 'রেটিং অফলাইনে সংরক্ষিত হয়েছে। ইন্টারনেট পেলে সার্ভারে যুক্ত হবে।',
    };
  }

  /**
   * Fetch rating summary from local database and optionally server.
   */
  async getRatingSummary(recipeId: string): Promise<RatingSummaryData | null> {
    if (!recipeId) return null;
    const installationId = await getInstallationId();

    // 1. Check local rating record
    const localRating = await ratingsRepository.getRating(recipeId, installationId);
    const localRecipe = await recipesRepository.getRecipeById(recipeId);

    const initialSummary: RatingSummaryData = {
      recipeId,
      averageRating: localRecipe?.averageRating || localRating?.averageRating || 0,
      ratingCount: localRecipe?.ratingCount || localRating?.ratingCount || 0,
      myRating: localRating?.rating || null,
      userRating: localRating?.rating || null,
      updatedAt: localRating?.updatedAt,
    };

    // 2. Fetch fresh summary from server if online
    try {
      const res = await apiClient.get<{ success: boolean; data: RatingSummaryData }>(
        `/api/v2/recipes/${encodeURIComponent(recipeId)}/ratings/summary?installationId=${encodeURIComponent(installationId)}`,
        { timeoutMs: 5000 },
      );

      if (res.data?.success && res.data.data) {
        const s = res.data.data;
        // Update local recipe aggregates if newer
        await recipesRepository.updateRatingAggregate(recipeId, s.averageRating, s.ratingCount);
        return s;
      }
    } catch {
      // Return local summary if offline
    }

    return initialSummary;
  }

  /**
   * Process and sync all pending offline ratings to server.
   */
  async syncPendingRatings(): Promise<number> {
    const pending = await ratingsRepository.getPendingRatings();
    if (pending.length === 0) return 0;

    let syncedCount = 0;
    for (const item of pending) {
      try {
        const res = await apiClient.put<{ success: boolean; data: RatingResponseData }>(
          `/api/v2/recipes/${encodeURIComponent(item.recipeId)}/ratings/me`,
          {
            rating: item.rating,
            installationId: item.installationId,
            sourceType: item.recipeId.startsWith('ai-') ? 'ai' : undefined,
          },
          {
            headers: {
              'x-installation-id': item.installationId,
            },
            timeoutMs: 8000,
          },
        );

        if (res.data?.success && res.data.data) {
          await ratingsRepository.markRatingSynced(item.recipeId, item.installationId, {
            averageRating: res.data.data.averageRating,
            ratingCount: res.data.data.ratingCount,
          });
          await recipesRepository.updateRatingAggregate(
            item.recipeId,
            res.data.data.averageRating,
            res.data.data.ratingCount,
          );
          syncedCount++;
        }
      } catch {
        // Stop batch on network error
        break;
      }
    }

    return syncedCount;
  }
}

export const ratingsService = new RatingsService();
