/**
 * Centralized GitHub Raw Image URL Resolver & Key Validator
 *
 * Supported repository layout:
 * rannabanna-assets/
 *   image/
 *     egg/ (egg.png, egg-boiled.png)
 *     vegetable/ (potato.png, onion.png, tomato.png)
 *     fish/ (hilsa.png, rui.png)
 *     meat/ (chicken.png, beef.png)
 *     ingredient/ (rice.png, lentil.png)
 *     recipe/ (egg-curry.png, aloo-bhorta.png)
 *     category/ (fish.png, vegetable.png)
 */

export const DEFAULT_IMAGE_BASE_URL = 'https://raw.githubusercontent.com/AbdullahAlMaksud/recipeon-monorepo/main';

/**
 * Get configured image base URL (GitHub Raw or public object storage like Cloudflare R2)
 */
export function getImageBaseUrl(): string {
  const url = process.env.IMAGE_BASE_URL?.trim();
  if (url && url.length > 0) {
    return url.replace(/\/+$/, '');
  }
  return DEFAULT_IMAGE_BASE_URL;
}

/**
 * Validate an image key against security rules:
 * - Must be a relative path string
 * - Rejects protocol URLs (http://, https://, ftp://, file://, data://, //)
 * - Rejects path traversal segments (.. or .)
 * - Rejects query strings (?) and fragments (#)
 * - Rejects backslashes and control/unsafe characters
 * - Ensures key starts with /image/ or image/
 */
export function validateImageKey(key: unknown): { valid: boolean; normalizedKey?: string; reason?: string } {
  if (typeof key !== 'string') {
    return { valid: false, reason: 'Image key must be a string' };
  }

  const trimmed = key.trim();
  if (!trimmed) {
    return { valid: false, reason: 'Image key cannot be empty' };
  }

  // Reject protocol schemes or protocol-relative URLs
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) || trimmed.startsWith('//')) {
    return { valid: false, reason: 'Absolute protocol URLs are not allowed as image keys' };
  }

  // Reject query strings and hash fragments
  if (trimmed.includes('?') || trimmed.includes('#')) {
    return { valid: false, reason: 'Query strings and URL fragments are not allowed in image keys' };
  }

  // Reject backslashes
  if (trimmed.includes('\\')) {
    return { valid: false, reason: 'Backslashes are not allowed in image keys' };
  }

  // Normalize leading slash
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;

  // Check path segments for traversal (.. or .) or empty segments (except leading)
  const segments = withLeadingSlash.split('/').filter(Boolean);
  for (const seg of segments) {
    if (seg === '.' || seg === '..') {
      return { valid: false, reason: 'Path traversal segments (".." or ".") are not allowed' };
    }
  }

  // Must begin with the "image/" taxonomy namespace
  if (segments[0] !== 'image') {
    return { valid: false, reason: 'Image key must start with "/image/"' };
  }

  // Safe character check: alphanumeric, dashes, underscores, dots, and slashes
  if (!/^\/image\/[a-zA-Z0-9_\-./]+$/.test(withLeadingSlash)) {
    return { valid: false, reason: 'Image key contains invalid characters' };
  }

  // Must have a valid file extension
  if (!/\.(png|jpg|jpeg|webp|svg)$/i.test(withLeadingSlash)) {
    return { valid: false, reason: 'Image key must have a valid image extension (.png, .jpg, .jpeg, .webp, .svg)' };
  }

  return { valid: true, normalizedKey: withLeadingSlash };
}

/**
 * Resolve an image key to a full public URL using the configured IMAGE_BASE_URL.
 * If the key is invalid or missing, returns undefined and does not throw.
 * Supports backward-compatible handling of legacy external URLs without crashing.
 */
export function resolveImageUrl(key: string | undefined | null): string | undefined {
  if (!key || typeof key !== 'string') {
    return undefined;
  }

  const trimmed = key.trim();
  if (!trimmed) {
    return undefined;
  }

  // Check if it's already a valid relative image key
  const validation = validateImageKey(trimmed);
  if (validation.valid && validation.normalizedKey) {
    const baseUrl = getImageBaseUrl();
    const cleanKey = validation.normalizedKey.replace(/^\/+/, '');
    return `${baseUrl}/${cleanKey}`;
  }

  // Safe backward-compatibility: If it is a legacy HTTP(S) URL (e.g. from existing catalog or seed)
  if (/^https?:\/\//i.test(trimmed)) {
    // Return legacy URL as is for client rendering, but never persist to new MongoDB records
    return trimmed;
  }

  // Invalid key: return undefined without crashing
  return undefined;
}

/**
 * Known mapping of ingredient/recipe slugs to canonical repository image keys
 */
const CANONICAL_IMAGE_KEYS: Record<string, string> = {
  // Recipes
  'dimer-jhol': '/image/recipe/egg-curry.png',
  'egg-curry': '/image/recipe/egg-curry.png',
  'aloo-bhorta': '/image/recipe/aloo-bhorta.png',
  'khichuri': '/image/recipe/khichuri.png',
  // Eggs
  'egg': '/image/egg/egg.png',
  'egg-boiled': '/image/egg/egg-boiled.png',
  // Vegetables
  'potato': '/image/vegetable/potato.png',
  'onion': '/image/vegetable/onion.png',
  'tomato': '/image/vegetable/tomato.png',
  'brinjal': '/image/vegetable/brinjal.png',
  'cauliflower': '/image/vegetable/cauliflower.png',
  'cabbage': '/image/vegetable/cabbage.png',
  'carrot': '/image/vegetable/carrot.png',
  'spinach': '/image/vegetable/spinach.png',
  'green-chili': '/image/vegetable/green-chili.png',
  // Fish
  'hilsa': '/image/fish/hilsa.png',
  'rui-fish': '/image/fish/rui.png',
  'rui': '/image/fish/rui.png',
  'shrimp': '/image/fish/shrimp.png',
  // Meat
  'chicken': '/image/meat/chicken.png',
  'beef': '/image/meat/beef.png',
  // Ingredients / Grains / Lentils
  'rice': '/image/ingredient/rice.png',
  'red-lentil': '/image/ingredient/lentil.png',
  'moong-dal': '/image/ingredient/moong-dal.png',
  // Staples
  'oil': '/image/ingredient/oil.png',
  'salt': '/image/ingredient/salt.png',
  'turmeric': '/image/ingredient/turmeric.png',
};

/**
 * Derive or migrate an image reference to a relative image key.
 * If slug or category is known, maps to canonical key; otherwise retains valid keys.
 */
export function deriveImageKey(
  currentImage: string | undefined | null,
  slugOrId?: string,
  category?: string,
): string | undefined {
  // If currentImage is already a valid image key, normalize and keep it
  if (currentImage) {
    const v = validateImageKey(currentImage);
    if (v.valid && v.normalizedKey) {
      return v.normalizedKey;
    }
  }

  // Lookup by slug or id
  if (slugOrId) {
    const canonical = CANONICAL_IMAGE_KEYS[slugOrId.toLowerCase()];
    if (canonical) return canonical;
  }

  // Fallback by category if provided
  if (slugOrId && category) {
    const safeCat = category.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const safeSlug = slugOrId.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    return `/image/${safeCat}/${safeSlug}.png`;
  }

  return undefined;
}
