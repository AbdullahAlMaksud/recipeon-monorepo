import { createHash } from 'node:crypto';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { aiEnabled, aiRefine } from './ai';
import { TtlCache } from './cache';
import { INGREDIENTS, INGREDIENTS_BY_ID } from './data/ingredients';
import { RECIPES } from './data/recipes';
import { matchRecipes, validateCatalog, youtubeSearchUrl, type Candidate } from './match';
import { rateLimit } from './rateLimit';
import {
  SuggestRequestSchema,
  type AiIdea,
  type AiOutput,
  type SuggestedRecipe,
  type SuggestResponse,
} from './schema';

validateCatalog(RECIPES, INGREDIENTS_BY_ID);

const STAPLES = INGREDIENTS.filter((i) => i.staple);
const MAX_CATALOG_RESULTS = 10;
const CANDIDATES_FOR_AI = 12;

const cache = new TtlCache<SuggestResponse>(60 * 60 * 1000, 500);

function catalogSuggestion(
  cand: Candidate,
  selected: Set<string>,
  reasonBn: string,
): SuggestedRecipe {
  const r = cand.recipe;
  return {
    id: r.id,
    source: 'catalog',
    nameBn: r.nameBn,
    nameEn: r.nameEn,
    emoji: r.emoji,
    descriptionBn: r.descriptionBn,
    cookTimeMin: r.cookTimeMin,
    servings: r.servings,
    difficulty: r.difficulty,
    image: r.image,
    ingredients: r.ingredients.map((i) => {
      const ing = INGREDIENTS_BY_ID.get(i.itemId);
      return {
        nameBn: ing?.nameBn ?? i.itemId,
        qtyBn: i.qtyBn,
        optional: Boolean(i.optional),
        status: ing?.staple ? 'staple' : selected.has(i.itemId) ? 'have' : 'missing',
      };
    }),
    stepsBn: r.stepsBn,
    tipsBn: r.tipsBn,
    videoUrl: youtubeSearchUrl(r.videoQuery),
    matchPercent: cand.matchPercent,
    missing: cand.missingIds.map((id) => INGREDIENTS_BY_ID.get(id)?.nameBn ?? id),
    reasonBn,
  };
}

function fallbackReason(cand: Candidate): string {
  if (cand.missingIds.length === 0) return 'আপনার সিলেক্ট করা আইটেম দিয়েই এখনই রান্না করা যাবে।';
  const names = cand.missingIds.map((id) => INGREDIENTS_BY_ID.get(id)?.nameBn ?? id).join(', ');
  return `আর ${names} থাকলেই রান্না করা যাবে।`;
}

function ideaSuggestion(idea: AiIdea): SuggestedRecipe {
  const hash = createHash('sha1').update(idea.nameBn).digest('hex').slice(0, 10);
  const have = idea.ingredients.filter((i) => i.status === 'have').length;
  const missing = idea.ingredients.filter((i) => i.status === 'missing');
  const total = have + missing.length;

  return {
    id: `ai-${hash}`,
    source: 'ai',
    nameBn: idea.nameBn,
    nameEn: idea.nameEn ?? '',
    emoji: '✨',
    descriptionBn: idea.descriptionBn,
    cookTimeMin: idea.cookTimeMin,
    servings: idea.servings,
    difficulty: idea.cookTimeMin <= 30 ? 'easy' : 'medium',
    ingredients: idea.ingredients.map((i) => ({ ...i, optional: false })),
    stepsBn: idea.stepsBn,
    tipsBn: idea.tipsBn,
    videoUrl: youtubeSearchUrl(`${idea.nameBn} রেসিপি`),
    matchPercent: total === 0 ? 100 : Math.round((100 * have) / total),
    missing: missing.map((i) => i.nameBn),
    reasonBn: 'AI-এর নতুন আইডিয়া, আপনার আইটেম দিয়ে এটাও বানানো যেতে পারে।',
  };
}

function buildSuggestions(
  candidates: Candidate[],
  selected: Set<string>,
  ai: AiOutput | null,
): SuggestedRecipe[] {
  const byId = new Map(candidates.map((c) => [c.recipe.id, c]));
  const used = new Set<string>();
  const result: SuggestedRecipe[] = [];

  // 1) AI's picks first (only ids that really are in our candidates — no hallucinated recipes).
  for (const pick of ai?.rankedRecipes ?? []) {
    const cand = byId.get(pick.recipeId);
    if (!cand || used.has(cand.recipe.id)) continue;
    used.add(cand.recipe.id);
    result.push(catalogSuggestion(cand, selected, pick.reasonBn || fallbackReason(cand)));
  }

  // 2) Fill the rest from the rule-based ranking.
  for (const cand of candidates) {
    if (result.length >= MAX_CATALOG_RESULTS) break;
    if (used.has(cand.recipe.id)) continue;
    used.add(cand.recipe.id);
    result.push(catalogSuggestion(cand, selected, fallbackReason(cand)));
  }

  // 3) AI-invented ideas go last and are clearly marked source: 'ai'.
  for (const idea of ai?.ideas ?? []) result.push(ideaSuggestion(idea));

  return result;
}

const app = new Hono();

app.use('*', cors());

app.get('/health', (c) => c.json({ ok: true, ai: aiEnabled(), recipes: RECIPES.length }));

app.get('/ingredients', (c) => {
  c.header('Cache-Control', 'public, max-age=3600');
  return c.json(INGREDIENTS.filter((i) => !i.staple));
});

app.post('/suggest', rateLimit(20, 60_000), async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'invalid_json' }, 400);
  }

  const parsed = SuggestRequestSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: 'invalid_request' }, 400);

  const ids = [...new Set(parsed.data.items)];
  const unknown = ids.filter((id) => !INGREDIENTS_BY_ID.has(id));
  if (unknown.length > 0) return c.json({ error: 'unknown_items', unknown }, 400);

  // Staples are assumed; only real selections drive matching.
  const selectedIds = ids.filter((id) => !INGREDIENTS_BY_ID.get(id)?.staple).sort();
  if (selectedIds.length === 0) return c.json({ error: 'no_items' }, 400);

  const cacheKey = selectedIds.join(',');
  const cached = cache.get(cacheKey);
  if (cached) return c.json(cached);

  const selected = new Set(selectedIds);
  const candidates = matchRecipes(selected, RECIPES, INGREDIENTS_BY_ID);

  const selectedIngredients = selectedIds.map((id) => INGREDIENTS_BY_ID.get(id)!);
  const ai = await aiRefine(selectedIngredients, STAPLES, candidates.slice(0, CANDIDATES_FOR_AI));

  const response: SuggestResponse = {
    suggestions: buildSuggestions(candidates, selected, ai),
    aiUsed: ai !== null,
  };

  // Only cache AI-enriched answers when AI is on; otherwise a later key setup would be shadowed for an hour.
  if (ai !== null || !aiEnabled()) cache.set(cacheKey, response);
  return c.json(response);
});

app.onError((err, c) => {
  console.error('[server] unhandled', err);
  return c.json({ error: 'internal_error' }, 500);
});

export default app;
