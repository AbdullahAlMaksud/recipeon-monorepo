/**
 * Image URL resolution and canonical key generators
 *
 * Folder structure:
 * - ingredient/{id}.{ext}
 * - recipe/{recipe_id}/{recipe_id}-{index}.{ext}
 */

export const DEFAULT_IMAGE_BASE_URL =
  process.env.NEXT_PUBLIC_IMAGE_BASE_URL ||
  'https://raw.githubusercontent.com/AbdullahAlMaksud/recipeon-files/main/assets';

/**
 * Resolve an image key or URL to a displayable preview URL
 */
export function resolveImageUrl(key: string | undefined | null): string {
  if (!key || typeof key !== 'string') return '';
  const trimmed = key.trim();
  if (!trimmed) return '';

  // If already starts with /api/image
  if (trimmed.startsWith('/api/image/')) {
    return trimmed;
  }

  // If already absolute protocol or base64 data URI
  if (/^(https?:|\/\/|data:)/i.test(trimmed)) {
    // If it's a raw.githubusercontent.com URL, proxy through /api/image to ensure authenticated access
    if (trimmed.includes('raw.githubusercontent.com')) {
      const matchAssets = trimmed.match(/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/[^/]+\/assets\/(.+)$/);
      if (matchAssets && matchAssets[1]) {
        return `/api/image/${matchAssets[1].replace(/^\/+/, '')}`;
      }
      const matchNoAssets = trimmed.match(/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/[^/]+\/(.+)$/);
      if (matchNoAssets && matchNoAssets[1]) {
        return `/api/image/${matchNoAssets[1].replace(/^\/+/, '')}`;
      }
    }
    return trimmed;
  }

  const base = (
    process.env.NEXT_PUBLIC_IMAGE_BASE_URL ||
    DEFAULT_IMAGE_BASE_URL
  ).replace(/\/+$/, '');

  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;

  // If base points to raw.githubusercontent.com, always proxy through /api/image
  if (base.includes('raw.githubusercontent.com')) {
    const cleanSub = normalized.startsWith('/assets/') ? normalized.slice(7) : normalized;
    return `/api/image${cleanSub}`;
  }

  // If base is already /api/image
  if (base === '/api/image' || base.endsWith('/api/image')) {
    const cleanSub = normalized.startsWith('/assets/') ? normalized.slice(7) : normalized;
    return `/api/image${cleanSub}`;
  }

  // If base is empty or relative
  if (!base) {
    const cleanSub = normalized.startsWith('/assets/') ? normalized.slice(7) : normalized;
    return `/api/image${cleanSub}`;
  }

  // If base ends with '/assets' and key starts with '/assets/', strip redundant prefix
  if (base.endsWith('/assets') && normalized.startsWith('/assets/')) {
    return `${base}${normalized.slice(7)}`;
  }

  return `${base}${normalized}`;
}

/**
 * Generate canonical image key for an ingredient:
 * e.g. /ingredient/potato.webp
 */
export function buildIngredientImageKey(ingredientId: string, ext = 'webp'): string {
  const cleanId = (ingredientId || 'item')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/(^-|-$)/g, '');
  const cleanExt = ext.replace(/^\./, '').toLowerCase() || 'webp';
  return `/ingredient/${cleanId}.${cleanExt}`;
}

/**
 * Generate canonical image key for a recipe:
 * e.g. /recipe/aloo-bhorta/aloo-bhorta-1.webp
 */
export function buildRecipeImageKey(recipeId: string, index = 1, ext = 'webp'): string {
  const cleanId = (recipeId || 'recipe')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/(^-|-$)/g, '');
  const cleanExt = ext.replace(/^\./, '').toLowerCase() || 'webp';
  return `/recipe/${cleanId}/${cleanId}-${index}.${cleanExt}`;
}
