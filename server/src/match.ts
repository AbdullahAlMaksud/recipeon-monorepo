import type { CatalogRecipe, Ingredient } from './schema';

export type Candidate = {
  recipe: CatalogRecipe;
  matchPercent: number;
  /** Required, non-staple ingredient ids the user has. */
  haveIds: string[];
  /** Required, non-staple ingredient ids the user is missing. */
  missingIds: string[];
};

export const MIN_MATCH_PERCENT = 50;

/**
 * Deterministic matcher. Works with zero AI and is the source of truth for
 * "what can I cook" — the AI only re-ranks and explains these results.
 *
 * - Staples (oil, salt, onion, spices…) never count for or against a recipe.
 * - Optional ingredients never count against a recipe.
 * - A recipe must use at least one selected, required ingredient.
 */
export function matchRecipes(
  selectedIds: Iterable<string>,
  recipes: CatalogRecipe[],
  ingredientsById: Map<string, Ingredient>,
  minPercent = MIN_MATCH_PERCENT,
): Candidate[] {
  const selected = new Set(selectedIds);
  const out: Candidate[] = [];

  for (const recipe of recipes) {
    const required = recipe.ingredients.filter(
      (i) => !i.optional && !ingredientsById.get(i.itemId)?.staple,
    );
    const haveIds = required.filter((i) => selected.has(i.itemId)).map((i) => i.itemId);
    const missingIds = required.filter((i) => !selected.has(i.itemId)).map((i) => i.itemId);

    if (haveIds.length === 0) continue;

    const matchPercent = Math.round((100 * haveIds.length) / required.length);
    if (matchPercent < minPercent) continue;

    out.push({ recipe, matchPercent, haveIds, missingIds });
  }

  return out.sort(
    (a, b) =>
      b.matchPercent - a.matchPercent ||
      b.haveIds.length - a.haveIds.length ||
      a.missingIds.length - b.missingIds.length ||
      a.recipe.id.localeCompare(b.recipe.id),
  );
}

/** Throws if the catalog references unknown ingredients or has duplicate ids. */
export function validateCatalog(
  recipes: CatalogRecipe[],
  ingredientsById: Map<string, Ingredient>,
): void {
  const seen = new Set<string>();
  for (const r of recipes) {
    if (seen.has(r.id)) throw new Error(`Duplicate recipe id: ${r.id}`);
    seen.add(r.id);
    for (const i of r.ingredients) {
      if (!ingredientsById.has(i.itemId)) {
        throw new Error(`Recipe "${r.id}" uses unknown ingredient "${i.itemId}"`);
      }
    }
    const nonStapleRequired = r.ingredients.filter(
      (i) => !i.optional && !ingredientsById.get(i.itemId)?.staple,
    );
    if (nonStapleRequired.length === 0) {
      throw new Error(`Recipe "${r.id}" has no required non-staple ingredient`);
    }
  }
}

export function youtubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}
