import { createHash } from 'node:crypto';
import { Hono, type Context } from 'hono';
import { cors } from 'hono/cors';
import { ObjectId } from 'mongodb';
import { aiEnabled, aiRefine } from './ai';
import { TtlCache } from './cache';
import {
  connectDb,
  getIngredientsCollection,
  getRecipesCollection,
  getAiRecipesCollection,
  saveAiRecipes,
} from './db';
import {
  INGREDIENTS,
  INGREDIENTS_BY_ID,
  RECIPES,
  loadIngredients,
  loadRecipes,
} from './catalog';
import { matchRecipes, validateCatalog, youtubeSearchUrl, type Candidate } from './match';
import { rateLimit } from './rateLimit';
import {
  SuggestRequestSchema,
  type AiIdea,
  type AiOutput,
  type SuggestedRecipe,
  type SuggestResponse,
} from './schema';
import v2App from './modules/v2';


const getStaples = () => INGREDIENTS.filter((i) => i.staple);
const MAX_CATALOG_RESULTS = 10;
const CANDIDATES_FOR_AI = 12;

export async function initApp(): Promise<void> {
  await connectDb();
  await loadIngredients();
  await loadRecipes();
  try {
    validateCatalog(RECIPES, INGREDIENTS_BY_ID);
  } catch (err) {
    console.warn('[app] Catalog validation notice:', (err as Error).message);
  }
}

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
      const slug = i.ingredientSlug || i.itemId || '';
      const ing =
        INGREDIENTS_BY_ID.get(slug) ||
        INGREDIENTS_BY_ID.get(slug.toLowerCase()) ||
        (i.itemId ? INGREDIENTS_BY_ID.get(i.itemId) : undefined) ||
        (i.itemId ? INGREDIENTS_BY_ID.get(i.itemId.toLowerCase()) : undefined);
      const img = i.image || i.imageUrl || ing?.image || '';
      return {
        ingredientSlug: slug,
        itemId: i.itemId || slug,
        nameBn: ing?.nameBn ?? i.nameBn ?? slug,
        nameEn: ing?.nameEn ?? i.nameEn ?? '',
        image: img,
        imageUrl: img,
        qtyBn: i.qtyBn,
        optional: Boolean(i.optional),
        staple: Boolean(ing?.staple),
        status: ing?.staple ? 'staple' : selected.has(i.itemId) || selected.has(slug) ? 'have' : 'missing',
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
    ingredients: idea.ingredients.map((i) => {
      const ing = INGREDIENTS.find(
        (item) =>
          item.nameBn === i.nameBn ||
          item.nameEn?.toLowerCase() === i.nameBn.toLowerCase() ||
          item.slug === i.nameBn,
      );
      const img = ing?.image || '';
      return {
        ...i,
        ingredientSlug: ing?.slug || '',
        itemId: ing?.id || ing?.slug || '',
        nameEn: ing?.nameEn || '',
        image: img,
        imageUrl: img,
        optional: false,
        staple: Boolean(ing?.staple),
      };
    }),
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

let initialized = false;
let initPromise: Promise<void> | null = null;

// Ensure database connection and catalog are initialized (works seamlessly on Vercel cold starts)
app.use('*', async (c, next) => {
  if (!initialized) {
    initPromise ??= initApp().then(() => {
      initialized = true;
    });
    await initPromise;
  }
  await next();
});

// V2 Modular API namespace
app.route('/api/v2', v2App);

app.get('/', (c) => {
  return c.json({
    ok: true,
    name: 'Patil Recipe Server API (পাতিল)',
    status: 'online',
    endpoints: {
      health: '/health',
      allIngredients: '/get-all-ingrediants',
      recipes: '/get-recipes',
      recipeDetails: '/get-recipe?id=:id',
      suggest: '/suggest',
      aiRecipes: '/ai-recipes',
    },
  });
});

app.get('/health', (c) => c.json({ ok: true, ai: aiEnabled(), recipes: RECIPES.length }));

// Backward compatibility redirect to consolidated /get-all-ingrediants endpoint
app.get('/ingredients', (c) => c.redirect('/get-all-ingrediants?staple=false&paginate=false', 308));

app.get('/ai-recipes', async (c) => {
  const col = getAiRecipesCollection();
  if (!col) return c.json({ recipes: [] });
  try {
    const docs = await col
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();
    return c.json({ recipes: docs });
  } catch (err) {
    console.warn('[ai-recipes] Error querying:', (err as Error).message);
    return c.json({ error: 'failed_to_fetch_ai_recipes' }, 500);
  }
});

/* ================================================================== */
/* 1. Collection: ingredients -> GET /get-all-ingrediants             */
/* Features: pagination, search, sort-by-category, staple, flat       */
/* ================================================================== */
const handleGetAllIngredients = async (c: Context) => {
  const paginate = c.req.query('paginate') !== 'false' && c.req.query('flat') !== 'true';
  const page = Math.max(1, parseInt(c.req.query('page') || '1', 10) || 1);
  const limitParam = c.req.query('limit');
  const limit = paginate
    ? Math.max(1, Math.min(500, parseInt(limitParam || '20', 10) || 20))
    : 1000;
  const search = (c.req.query('search') || c.req.query('q') || '').trim();
  const category = (c.req.query('category') || '').trim();
  const sortBy = (c.req.query('sort') || c.req.query('sortBy') || 'category').trim();
  const sortOrder = c.req.query('order') === 'desc' ? -1 : 1;
  const stapleQuery = c.req.query('staple');

  const col = getIngredientsCollection();

  if (col) {
    try {
      const filter: Record<string, any> = {};

      if (search) {
        const regex = new RegExp(search, 'i');
        filter.$or = [
          { nameBn: { $regex: regex } },
          { nameEn: { $regex: regex } },
          { slug: { $regex: regex } },
        ];
      }

      if (category && category !== 'all') {
        filter.category = category;
      }

      if (stapleQuery === 'false') {
        filter.staple = { $ne: true };
        filter.category = { $ne: 'staple' };
      } else if (stapleQuery === 'true') {
        filter.$or = [{ staple: true }, { category: 'staple' }];
      }

      const sortOptions: Record<string, 1 | -1> = {};
      if (sortBy === 'category') {
        sortOptions.category = sortOrder;
        sortOptions.nameBn = 1;
      } else if (sortBy === 'name' || sortBy === 'nameBn') {
        sortOptions.nameBn = sortOrder;
      } else if (sortBy === 'nameEn') {
        sortOptions.nameEn = sortOrder;
      } else {
        sortOptions[sortBy] = sortOrder;
      }

      const skip = paginate ? (page - 1) * limit : 0;
      const [docs, total] = await Promise.all([
        col.find(filter).sort(sortOptions).skip(skip).limit(limit).toArray(),
        col.countDocuments(filter),
      ]);

      const data = docs.map((doc: any) => ({
        _id: String(doc._id),
        id: doc.slug || doc.id || String(doc._id),
        slug: doc.slug || doc.id,
        name: doc.nameBn,
        nameBn: doc.nameBn,
        nameEn: doc.nameEn,
        category: doc.category,
        image: doc.image || '',
        emoji: doc.emoji || '',
        staple: Boolean(doc.staple || doc.category === 'staple'),
      }));

      if (!paginate) {
        c.header('Cache-Control', 'public, max-age=3600');
        return c.json(data);
      }

      return c.json({
        success: true,
        data,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit) || 1,
          hasNextPage: page * limit < total,
          hasPrevPage: page > 1,
        },
      });
    } catch (err) {
      console.warn('[get-all-ingredients] MongoDB query error:', (err as Error).message);
    }
  }

  // Fallback to in-memory INGREDIENTS
  let list = [...INGREDIENTS];

  if (search) {
    const s = search.toLowerCase();
    list = list.filter(
      (i) =>
        i.nameBn.includes(s) ||
        i.nameEn.toLowerCase().includes(s) ||
        (i.slug && i.slug.toLowerCase().includes(s)) ||
        i.id.toLowerCase().includes(s),
    );
  }

  if (category && category !== 'all') {
    list = list.filter((i) => i.category === category);
  }

  if (stapleQuery === 'false') {
    list = list.filter((i) => !i.staple && i.category !== 'staple');
  } else if (stapleQuery === 'true') {
    list = list.filter((i) => Boolean(i.staple || i.category === 'staple'));
  }

  list.sort((a, b) => {
    if (sortBy === 'category') {
      const cmp = a.category.localeCompare(b.category);
      return sortOrder === 1 ? cmp || a.nameBn.localeCompare(b.nameBn) : -cmp;
    }
    if (sortBy === 'nameEn') {
      return sortOrder === 1 ? a.nameEn.localeCompare(b.nameEn) : b.nameEn.localeCompare(a.nameEn);
    }
    return sortOrder === 1 ? a.nameBn.localeCompare(b.nameBn) : b.nameBn.localeCompare(a.nameBn);
  });

  const total = list.length;
  const skip = paginate ? (page - 1) * limit : 0;
  const paged = paginate ? list.slice(skip, skip + limit) : list;
  const data = paged.map((i) => ({
    ...i,
    name: i.nameBn,
  }));

  if (!paginate) {
    c.header('Cache-Control', 'public, max-age=3600');
    return c.json(data);
  }

  return c.json({
    success: true,
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  });
};

app.get('/get-all-ingrediants', handleGetAllIngredients);
app.get('/get-all-ingredients', handleGetAllIngredients);

/* ================================================================== */
/* 2. Collection: recipe -> GET /get-recipes                          */
/* Payload: ingredients ids (e.g. ?ingredients=potato,egg)            */
/* Response: name, description, coverImage, time, difficulty, pages   */
/* ================================================================== */
app.get('/get-recipes', async (c) => {
  const page = Math.max(1, parseInt(c.req.query('page') || '1', 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(c.req.query('limit') || '10', 10) || 10));
  const sourceFilter = (c.req.query('source') || 'all').trim().toLowerCase(); // 'all' | 'catalog' | 'ai'

  const rawIngredients =
    c.req.query('ingredients') ||
    c.req.query('ids') ||
    c.req.query('items') ||
    c.req.query('ingredientIds') ||
    '';

  const selectedIds = rawIngredients
    ? rawIngredients
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    : [];

  const selectedSet = new Set(selectedIds);
  const col = getRecipesCollection();
  const aiCol = getAiRecipesCollection();

  // Helper to format a recipe item consistently
  const formatRecipeItem = (r: any, matchedCount?: number, matchPercent?: number) => {
    const isAi = Boolean(
      r.source === 'ai' ||
      r.isAi === true ||
      (typeof r.recipeId === 'string' && r.recipeId.startsWith('ai-')) ||
      (typeof r.id === 'string' && r.id.startsWith('ai-')) ||
      (typeof r.slug === 'string' && r.slug.startsWith('ai-')),
    );
    const cover = (Array.isArray(r.coverImages) && r.coverImages[0]) || r.image || '';
    const id = r.slug || r.id || r.recipeId || String(r._id || '');

    return {
      _id: String(r._id || ''),
      id,
      slug: r.slug || r.id || r.recipeId || id,
      name: r.nameBn,
      nameBn: r.nameBn,
      nameEn: r.nameEn || '',
      description: r.descriptionBn || '',
      descriptionBn: r.descriptionBn || '',
      coverImage: cover,
      time: Number(r.cookTimeMin) || 30,
      cookTimeMin: Number(r.cookTimeMin) || 30,
      difficulty: r.difficulty || 'medium',
      servings: Number(r.servings) || 2,
      source: isAi ? 'ai' : 'catalog',
      isAi,
      badge: isAi ? 'AI Generated' : 'Catalog',
      ...(matchedCount !== undefined ? { matchedCount, matchPercent: matchPercent ?? 0 } : {}),
    };
  };

  // If ingredients are passed, match and rank recipes across catalog AND/OR AI recipes
  if (selectedIds.length > 0) {
    let allCandidates: Array<{
      recipe: any;
      matchedCount: number;
      matchPercent: number;
    }> = [];

    // 1. Search catalog recipes (if not source=ai)
    if (sourceFilter !== 'ai' && col) {
      try {
        const docs = await col
          .find({
            $or: [
              { 'ingredients.ingredientSlug': { $in: selectedIds } },
              { 'ingredients.itemId': { $in: selectedIds } },
            ],
          })
          .toArray();

        for (const doc of docs) {
          const recipeIngredients = (doc.ingredients || []).map(
            (i: any) => (i.ingredientSlug || i.itemId || '').toLowerCase(),
          );
          const matched = recipeIngredients.filter((id: string) => selectedSet.has(id));
          const matchPercent =
            recipeIngredients.length > 0
              ? Math.round((matched.length / recipeIngredients.length) * 100)
              : 0;
          allCandidates.push({
            recipe: { ...doc, source: 'catalog' },
            matchedCount: matched.length,
            matchPercent,
          });
        }
      } catch (err) {
        console.warn('[get-recipes] MongoDB catalog query error:', (err as Error).message);
      }
    }

    // 2. Search AI recipes (if not source=catalog)
    if (sourceFilter !== 'catalog' && aiCol) {
      try {
        const aiDocs = await aiCol
          .find({
            $or: [
              { selectedIngredients: { $in: selectedIds } },
              { 'ingredients.nameBn': { $in: selectedIds } },
            ],
          })
          .toArray();

        for (const doc of aiDocs) {
          const selIngs = Array.isArray(doc.selectedIngredients) ? doc.selectedIngredients : [];
          const matched = selIngs.filter((id: string) => selectedSet.has(id.toLowerCase()));
          const matchPercent =
            selIngs.length > 0
              ? Math.round((matched.length / selIngs.length) * 100)
              : Number(doc.matchPercent) || 50;
          allCandidates.push({
            recipe: { ...doc, source: 'ai' },
            matchedCount: matched.length || 1,
            matchPercent,
          });
        }
      } catch (err) {
        console.warn('[get-recipes] MongoDB ai_recipes query error:', (err as Error).message);
      }
    }

    // In-memory fallback if no DB matches found
    if (allCandidates.length === 0 && sourceFilter !== 'ai') {
      for (const r of RECIPES) {
        const recipeIngredients = r.ingredients.map((i) =>
          (i.ingredientSlug || i.itemId || '').toLowerCase(),
        );
        const matched = recipeIngredients.filter((id) => selectedSet.has(id));
        if (matched.length > 0) {
          const matchPercent = Math.round((matched.length / recipeIngredients.length) * 100);
          allCandidates.push({
            recipe: { ...r, source: 'catalog' },
            matchedCount: matched.length,
            matchPercent,
          });
        }
      }
    }

    // Sort by matchedCount descending, then matchPercent descending
    allCandidates.sort(
      (a, b) => b.matchedCount - a.matchedCount || b.matchPercent - a.matchPercent,
    );

    const total = allCandidates.length;
    const skip = (page - 1) * limit;
    const paged = allCandidates.slice(skip, skip + limit);
    const data = paged.map(({ recipe: r, matchedCount, matchPercent }) =>
      formatRecipeItem(r, matchedCount, matchPercent),
    );

    return c.json({
      success: true,
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    });
  }

  // If no ingredients are passed, return paginated list of recipes (catalog + AI based on source filter)
  let catalogDocs: any[] = [];
  let aiDocs: any[] = [];

  if (sourceFilter !== 'ai') {
    if (col) {
      try {
        catalogDocs = await col.find({}).sort({ nameBn: 1 }).toArray();
      } catch (err) {
        console.warn('[get-recipes] MongoDB catalog fetch error:', (err as Error).message);
      }
    }
    if (catalogDocs.length === 0) {
      catalogDocs = [...RECIPES];
    }
  }

  if (sourceFilter !== 'catalog' && aiCol) {
    try {
      aiDocs = await aiCol.find({}).sort({ createdAt: -1 }).toArray();
    } catch (err) {
      console.warn('[get-recipes] MongoDB ai_recipes fetch error:', (err as Error).message);
    }
  }

  // Format all docs and tag with source
  const formattedCatalog = catalogDocs.map((r) => formatRecipeItem({ ...r, source: 'catalog' }));
  const formattedAi = aiDocs.map((r) => formatRecipeItem({ ...r, source: 'ai' }));

  // When source=all, put AI recipes first or merged
  let combined: any[] = [];
  if (sourceFilter === 'ai') {
    combined = formattedAi;
  } else if (sourceFilter === 'catalog') {
    combined = formattedCatalog;
  } else {
    // Interleave or list AI recipes first then catalog
    combined = [...formattedAi, ...formattedCatalog];
  }

  const total = combined.length;
  const skip = (page - 1) * limit;
  const paged = combined.slice(skip, skip + limit);

  return c.json({
    success: true,
    data: paged,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  });
});

/* ================================================================== */
/* 3. Collection: recipe -> GET /get-recipe                           */
/* Payload: recipe id (via query ?id=... or URL param /:id)           */
/* Response: Complete recipe object with all details                  */
/* ================================================================== */
const handleGetSingleRecipe = async (c: Context) => {
  const recipeId = (
    c.req.query('id') ||
    c.req.query('recipeId') ||
    c.req.query('slug') ||
    c.req.param('id') ||
    ''
  ).trim();

  if (!recipeId) {
    return c.json(
      {
        success: false,
        error: 'missing_recipe_id',
        message: 'রেসিপি আইডি প্রদান করুন (query parameter: ?id=... বা URL path: /get-recipe/:id)',
      },
      400,
    );
  }

  const col = getRecipesCollection();
  let recipeDoc: any = null;

  if (col) {
    try {
      const conditions: any[] = [{ slug: recipeId }, { id: recipeId }, { _id: recipeId }];
      if (ObjectId.isValid(recipeId)) {
        conditions.push({ _id: new ObjectId(recipeId) });
      }
      recipeDoc = await col.findOne({ $or: conditions });
    } catch (err) {
      console.warn('[get-recipe] MongoDB query error:', (err as Error).message);
    }
  }

  // Also check ai_recipes collection if not found in catalog recipes
  if (!recipeDoc) {
    const aiCol = getAiRecipesCollection();
    if (aiCol) {
      try {
        const conditions: any[] = [
          { recipeId },
          { id: recipeId },
          { _id: recipeId },
        ];
        if (ObjectId.isValid(recipeId)) {
          conditions.push({ _id: new ObjectId(recipeId) });
        }
        recipeDoc = await aiCol.findOne({ $or: conditions });
      } catch {}
    }
  }

  // Fallback to in-memory RECIPES
  if (!recipeDoc) {
    recipeDoc = RECIPES.find(
      (r) => r.slug === recipeId || r.id === recipeId || r._id === recipeId,
    );
  }

  if (!recipeDoc) {
    return c.json(
      {
        success: false,
        error: 'recipe_not_found',
        message: `"${recipeId}" আইডির কোনো রেসিপি পাওয়া যায়নি।`,
      },
      404,
    );
  }

  // Enrich recipe with full fields
  const cover =
    (Array.isArray(recipeDoc.coverImages) && recipeDoc.coverImages[0]) ||
    recipeDoc.image ||
    '';

  const enrichedIngredients = (recipeDoc.ingredients || []).map((i: any) => {
    const slug = i.ingredientSlug || i.itemId || '';
    const ing =
      INGREDIENTS_BY_ID.get(slug) ||
      INGREDIENTS_BY_ID.get(slug.toLowerCase()) ||
      (i.itemId ? INGREDIENTS_BY_ID.get(i.itemId) : undefined) ||
      (i.itemId ? INGREDIENTS_BY_ID.get(i.itemId.toLowerCase()) : undefined);
    const img = i.image || i.imageUrl || ing?.image || '';
    return {
      ingredientSlug: slug,
      itemId: i.itemId || slug,
      nameBn: i.nameBn || ing?.nameBn || slug,
      nameEn: ing?.nameEn || i.nameEn || '',
      image: img,
      imageUrl: img,
      qtyBn: i.qtyBn || '',
      optional: Boolean(i.optional),
      staple: Boolean(ing?.staple || i.staple),
    };
  });

  const fullData = {
    _id: String(recipeDoc._id || ''),
    id: recipeDoc.slug || recipeDoc.id || recipeDoc.recipeId || String(recipeDoc._id),
    slug: recipeDoc.slug || recipeDoc.id || recipeDoc.recipeId,
    name: recipeDoc.nameBn,
    nameBn: recipeDoc.nameBn,
    nameEn: recipeDoc.nameEn || '',
    description: recipeDoc.descriptionBn,
    descriptionBn: recipeDoc.descriptionBn,
    coverImage: cover,
    coverImages: Array.isArray(recipeDoc.coverImages)
      ? recipeDoc.coverImages
      : cover
        ? [cover]
        : [],
    time: recipeDoc.cookTimeMin,
    cookTimeMin: recipeDoc.cookTimeMin,
    servings: recipeDoc.servings || 2,
    difficulty: recipeDoc.difficulty || 'medium',
    ingredients: enrichedIngredients,
    steps: recipeDoc.stepsBn || [],
    stepsBn: recipeDoc.stepsBn || [],
    tips: recipeDoc.tipsBn || '',
    tipsBn: recipeDoc.tipsBn || '',
    videoQuery: recipeDoc.videoQuery || `${recipeDoc.nameBn} রেসিপি`,
    videoUrl:
      recipeDoc.videoUrl ||
      youtubeSearchUrl(recipeDoc.videoQuery || `${recipeDoc.nameBn} রেসিপি`),
    source: (recipeDoc.recipeId?.startsWith('ai-') || recipeDoc.source === 'ai' || recipeDoc.isAi) ? 'ai' : 'catalog',
    isAi: Boolean(recipeDoc.recipeId?.startsWith('ai-') || recipeDoc.source === 'ai' || recipeDoc.isAi),
    badge: (recipeDoc.recipeId?.startsWith('ai-') || recipeDoc.source === 'ai' || recipeDoc.isAi) ? 'AI Generated' : 'Catalog',
    createdAt: recipeDoc.createdAt,
  };

  return c.json({
    success: true,
    data: fullData,
  });
};

app.get('/get-recipe', handleGetSingleRecipe);
app.get('/get-recipe/:id', handleGetSingleRecipe);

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
  const ai = await aiRefine(selectedIngredients, getStaples(), candidates.slice(0, CANDIDATES_FOR_AI));

  const response: SuggestResponse = {
    suggestions: buildSuggestions(candidates, selected, ai),
    aiUsed: ai !== null,
  };

  // Persist AI-generated recipes to separate MongoDB collection
  const aiSuggestions = response.suggestions.filter((s) => s.source === 'ai');
  if (aiSuggestions.length > 0) {
    try {
      await saveAiRecipes(aiSuggestions, selectedIds);
    } catch (err) {
      console.warn('[suggest] Error storing AI recipes:', (err as Error).message);
    }
  }

  // Only cache AI-enriched answers when AI is on; otherwise a later key setup would be shadowed for an hour.
  if (ai !== null || !aiEnabled()) cache.set(cacheKey, response);
  return c.json(response);
});

app.onError((err, c) => {
  console.error('[server] unhandled', err);
  return c.json({ error: 'internal_error' }, 500);
});

export default app;
