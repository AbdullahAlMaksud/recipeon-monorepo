import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { imageMetadataRepository } from '@/db';
import { INGREDIENT_IMAGES } from '@/lib/ingredient-images';

const DEFAULT_IMAGE_BASE_URL =
  'https://raw.githubusercontent.com/AbdullahAlMaksud/recipeon-monorepo/main';

const ENV_IMAGE_BASE_URL = process.env.EXPO_PUBLIC_IMAGE_BASE_URL?.trim();

let _dynamicBaseUrl: string | null = null;

export function setDynamicImageBaseUrl(url: string): void {
  if (typeof url === 'string' && url.trim()) {
    _dynamicBaseUrl = url.trim().replace(/\/+$/, '');
  }
}

/**
 * Get active configured base URL for GitHub image hosting.
 */
export function getImageBaseUrl(): string {
  if (_dynamicBaseUrl) {
    return _dynamicBaseUrl;
  }
  if (ENV_IMAGE_BASE_URL) {
    return ENV_IMAGE_BASE_URL.replace(/\/+$/, '');
  }
  return DEFAULT_IMAGE_BASE_URL.replace(/\/+$/, '');
}

/**
 * Validates whether an image key follows the safe relative image key specification.
 * Rejects protocol URLs, directory traversals, query strings, and fragments.
 */
export function isValidImageKey(key: unknown): boolean {
  if (typeof key !== 'string' || !key.trim()) return false;
  const trimmed = key.trim();

  // Reject protocol prefixes (http://, https://, //, file://, data:)
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) || trimmed.startsWith('//')) {
    return false;
  }

  // Reject path traversal
  if (trimmed.includes('..') || trimmed.includes('\\')) {
    return false;
  }

  // Reject query strings and hash fragments
  if (trimmed.includes('?') || trimmed.includes('#')) {
    return false;
  }

  // Must match standard relative asset path: e.g. /image/egg/egg.png or image/egg/egg.png
  // Allow alphanumeric, slashes, dashes, underscores, and dots for extensions
  if (!/^\/?image\/[a-zA-Z0-9_\-\/]+(\.(png|jpg|jpeg|webp|svg))?$/i.test(trimmed)) {
    return false;
  }

  return true;
}

/**
 * Resolves an image key to its full remote GitHub asset URL.
 * Throws an error or returns empty string if the key is invalid.
 */
export function resolveImageUrl(imageKey: string): string {
  if (!imageKey) return '';

  // If already a full HTTP/HTTPS URL (legacy fallback), return sanitized URL
  if (/^https?:\/\//i.test(imageKey)) {
    return imageKey;
  }

  if (!isValidImageKey(imageKey)) {
    if (__DEV__) {
      console.warn(`[image.service] Rejected invalid image key: "${imageKey}"`);
    }
    return '';
  }

  const baseUrl = getImageBaseUrl();
  const normalizedKey = imageKey.trim().replace(/^\/+/, '');
  return `${baseUrl}/${normalizedKey}`;
}

/**
 * Resolves the best available recipe cover image, prioritizing working Unsplash/CDN URLs
 * and resolving relative image keys via dynamic base URL. Filters out /OWNER/ placeholders.
 */
export function getRecipeCoverUrls(
  imageKeyOrUrl?: string,
  coverImages?: string[],
): { primary: string; all: string[] } {
  const candidates: string[] = [];
  if (Array.isArray(coverImages)) {
    candidates.push(...coverImages);
  }
  if (imageKeyOrUrl) {
    candidates.push(imageKeyOrUrl);
  }

  const resolvedUrls: string[] = [];
  for (const item of candidates) {
    if (typeof item !== 'string' || !item.trim()) continue;
    const trimmed = item.trim();

    if (trimmed.includes('/OWNER/')) continue;

    if (/^https?:\/\//i.test(trimmed)) {
      resolvedUrls.push(trimmed);
    } else if (trimmed.startsWith('/image/') || trimmed.startsWith('image/')) {
      const resolved = resolveImageUrl(trimmed);
      if (resolved && !resolved.includes('/OWNER/')) {
        resolvedUrls.push(resolved);
      }
    }
  }

  const uniqueUrls = Array.from(new Set(resolvedUrls));

  // Prioritize working Unsplash/CDN URLs over GitHub raw URLs
  const unsplashUrls = uniqueUrls.filter((u) => u.includes('unsplash.com'));
  const otherUrls = uniqueUrls.filter((u) => !u.includes('unsplash.com'));
  const ordered = [...unsplashUrls, ...otherUrls];

  const primary = ordered[0] || '';
  return { primary, all: ordered };
}

/**
 * Resolves the best ingredient photo URL, prioritizing curated Unsplash food photography
 * from INGREDIENT_IMAGES over placeholder paths.
 */
export function getIngredientPhotoUrl(slug?: string, imageKeyOrUrl?: string): string {
  const normSlug = (slug || '').toLowerCase().trim();
  // 1. If we have a verified Unsplash food photo in INGREDIENT_IMAGES, use it!
  if (normSlug && INGREDIENT_IMAGES[normSlug]) {
    return INGREDIENT_IMAGES[normSlug];
  }

  if (imageKeyOrUrl && typeof imageKeyOrUrl === 'string') {
    // 2. Reject placeholder /OWNER/ paths
    if (imageKeyOrUrl.includes('/OWNER/')) return '';

    // 3. If valid external HTTP/HTTPS URL
    if (/^https?:\/\//i.test(imageKeyOrUrl) && !imageKeyOrUrl.includes('raw.githubusercontent.com')) {
      return imageKeyOrUrl;
    }

    // 4. Try resolve
    const resolved = resolveImageUrl(imageKeyOrUrl);
    if (resolved && !resolved.includes('/OWNER/')) {
      return resolved;
    }
  }

  return '';
}

/**
 * Generate a safe unique local filename for an image key.
 */
export function keyToLocalFilename(imageKey: string): string {
  const normalized = imageKey.trim().replace(/^\/+/, '');
  return normalized.replace(/[^a-zA-Z0-9._-]/g, '_');
}

/**
 * In-flight download promises to prevent duplicate simultaneous downloads for the same key.
 */
const activeDownloads = new Map<string, Promise<string>>();

export class ImageService {
  private localDir: string | null = null;
  private dirInitialized = false;

  private async ensureStorageDir(): Promise<string | null> {
    if (Platform.OS === 'web' || !FileSystem.documentDirectory) {
      return null;
    }

    if (this.dirInitialized && this.localDir) {
      return this.localDir;
    }

    this.localDir = `${FileSystem.documentDirectory}rannabanna_images/`;
    try {
      const info = await FileSystem.getInfoAsync(this.localDir);
      if (!info.exists) {
        await FileSystem.makeDirectoryAsync(this.localDir, { intermediates: true });
      }
      this.dirInitialized = true;
      return this.localDir;
    } catch (err) {
      console.warn('[image.service] Failed to ensure local image directory:', err);
      return null;
    }
  }

  /**
   * Check if a valid local offline copy exists for the given image key.
   */
  async getLocalImageUri(imageKey: string): Promise<string | null> {
    if (!imageKey || !isValidImageKey(imageKey)) return null;

    // 1. Check metadata in SQLite
    const meta = await imageMetadataRepository.getMetadata(imageKey);
    if (meta?.localUri && meta.downloadStatus === 'completed') {
      try {
        const info = await FileSystem.getInfoAsync(meta.localUri);
        if (info.exists && !info.isDirectory) {
          return meta.localUri;
        }
      } catch {
        // File may have been purged by OS
      }
    }

    // 2. Fallback check standard file path
    const dir = await this.ensureStorageDir();
    if (!dir) return null;

    const targetPath = `${dir}${keyToLocalFilename(imageKey)}`;
    try {
      const info = await FileSystem.getInfoAsync(targetPath);
      if (info.exists && !info.isDirectory) {
        // Update metadata record
        await imageMetadataRepository.upsertMetadata({
          imageKey,
          localUri: targetPath,
          downloadStatus: 'completed',
          fileSize: info.size,
          lastVerifiedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        return targetPath;
      }
    } catch {
      // Quiet fallback
    }

    return null;
  }

  /**
   * Resolve an image to either local file URI (if retained offline) or remote URL.
   */
  async resolveDisplayUri(imageKeyOrUrl: string | undefined): Promise<string> {
    if (!imageKeyOrUrl) return '';

    // If it's a full remote URL, return as-is
    if (/^https?:\/\//i.test(imageKeyOrUrl)) {
      return imageKeyOrUrl;
    }

    // Check if offline file exists
    const localUri = await this.getLocalImageUri(imageKeyOrUrl);
    if (localUri) {
      return localUri;
    }

    // Fall back to resolved remote URL
    return resolveImageUrl(imageKeyOrUrl);
  }

  /**
   * Download and retain an image offline in persistent app storage.
   * Prevents concurrent duplicate downloads and writes safely to temp path first.
   */
  async downloadAndPersistImage(imageKey: string): Promise<string> {
    if (!isValidImageKey(imageKey)) {
      return '';
    }

    // Check if already available locally
    const existing = await this.getLocalImageUri(imageKey);
    if (existing) {
      return existing;
    }

    // Deduplicate in-flight downloads
    if (activeDownloads.has(imageKey)) {
      return activeDownloads.get(imageKey)!;
    }

    const downloadTask = (async (): Promise<string> => {
      const remoteUrl = resolveImageUrl(imageKey);
      if (!remoteUrl) return '';

      const dir = await this.ensureStorageDir();
      if (!dir) {
        // Native filesystem not available (e.g. web), return remote URL
        return remoteUrl;
      }

      const targetPath = `${dir}${keyToLocalFilename(imageKey)}`;
      const tempPath = `${targetPath}.tmp_${Date.now()}`;

      try {
        await imageMetadataRepository.upsertMetadata({
          imageKey,
          localUri: null,
          downloadStatus: 'downloading',
          updatedAt: new Date().toISOString(),
        });

        const result = await FileSystem.downloadAsync(remoteUrl, tempPath);
        if (result.status >= 200 && result.status < 300) {
          // Move temp to final target atomically
          await FileSystem.moveAsync({
            from: tempPath,
            to: targetPath,
          });

          const info = await FileSystem.getInfoAsync(targetPath);
          await imageMetadataRepository.upsertMetadata({
            imageKey,
            localUri: targetPath,
            downloadStatus: 'completed',
            fileSize: info.exists ? info.size : null,
            lastVerifiedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });

          return targetPath;
        }

        // Clean up failed temp file
        await FileSystem.deleteAsync(tempPath, { idempotent: true });
        await imageMetadataRepository.upsertMetadata({
          imageKey,
          downloadStatus: 'failed',
          updatedAt: new Date().toISOString(),
        });
        return remoteUrl;
      } catch {
        try {
          await FileSystem.deleteAsync(tempPath, { idempotent: true });
        } catch {
          // Ignore temp cleanup error
        }
        await imageMetadataRepository.upsertMetadata({
          imageKey,
          downloadStatus: 'failed',
          updatedAt: new Date().toISOString(),
        });
        return remoteUrl;
      } finally {
        activeDownloads.delete(imageKey);
      }
    })();

    activeDownloads.set(imageKey, downloadTask);
    return downloadTask;
  }

  /**
   * Pre-cache small ingredient images in the background after bootstrap/sync.
   * Processes in throttled batches to avoid saturating network or blocking UI.
   */
  async cachePriorityIngredients(imageKeys: string[]): Promise<void> {
    const validKeys = imageKeys.filter((k) => isValidImageKey(k));
    const BATCH_SIZE = 4;

    for (let i = 0; i < validKeys.length; i += BATCH_SIZE) {
      const batch = validKeys.slice(i, i + BATCH_SIZE);
      await Promise.allSettled(
        batch.map((k) => this.downloadAndPersistImage(k)),
      );
    }
  }
}

export const imageService = new ImageService();
