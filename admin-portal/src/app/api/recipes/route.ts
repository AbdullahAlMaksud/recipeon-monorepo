import { NextRequest, NextResponse } from 'next/server';
import { getRecipesCol, getIngredientsCol, recordSyncChange } from '@/lib/mongodb';


export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get('search') || searchParams.get('q') || '').trim();
    const sourceType = searchParams.get('sourceType') || 'all'; // all, ai, manual
    const isVerified = searchParams.get('isVerified') || 'all'; // all, true, false
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const sortBy = searchParams.get('sortBy') || 'createdAt'; // createdAt, name, time, rating
    const sortOrder = searchParams.get('order') === 'asc' ? 1 : -1;

    const col = await getRecipesCol();
    const filter: Record<string, any> = {};

    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [
        { nameBn: { $regex: regex } },
        { nameEn: { $regex: regex } },
        { slug: { $regex: regex } },
        { 'ingredients.nameBn': { $regex: regex } },
      ];
    }

    if (sourceType === 'ai') {
      filter.$or = [
        { sourceType: 'ai' },
        { source: 'ai' },
        { isAi: true },
        { slug: { $regex: '^ai-' } },
      ];
    } else if (sourceType === 'manual') {
      filter.$and = [
        { sourceType: { $ne: 'ai' } },
        { source: { $ne: 'ai' } },
        { isAi: { $ne: true } },
        { slug: { $not: { $regex: '^ai-' } } },
      ];
    }

    if (isVerified === 'true') {
      filter.isVerified = true;
    } else if (isVerified === 'false') {
      filter.isVerified = { $ne: true };
    }

    const sortOptions: Record<string, 1 | -1> = {};
    if (sortBy === 'name') {
      sortOptions.nameBn = sortOrder;
    } else if (sortBy === 'time') {
      sortOptions.cookTimeMin = sortOrder;
    } else if (sortBy === 'rating') {
      sortOptions.averageRating = sortOrder;
    } else {
      sortOptions.createdAt = sortOrder;
    }

    const skip = (page - 1) * limit;
    const [docs, total] = await Promise.all([
      col.find(filter).sort(sortOptions).skip(skip).limit(limit).toArray(),
      col.countDocuments(filter),
    ]);

    // Collect all ingredient slugs from all recipes on this page
    const allSlugs = new Set<string>();
    for (const doc of docs) {
      if (Array.isArray(doc.ingredients)) {
        for (const ing of doc.ingredients) {
          const s = ing.ingredientSlug || ing.itemId || ing.slug;
          if (s) allSlugs.add(s);
        }
      }
    }

    const ingMap = new Map<string, any>();
    if (allSlugs.size > 0) {
      const ingCol = await getIngredientsCol();
      const slugArray = Array.from(allSlugs);
      const matched = await ingCol
        .find({
          $or: [{ slug: { $in: slugArray } }, { id: { $in: slugArray } }],
        })
        .toArray();
      for (const m of matched) {
        if (m.slug) ingMap.set(m.slug, m);
        if (m.id) ingMap.set(m.id, m);
      }
    }

    const items = docs.map((doc: any) => {
      const coverImages = Array.isArray(doc.coverImages) && doc.coverImages.length > 0
        ? doc.coverImages
        : doc.image
        ? [doc.image]
        : [];

      return {
        ...doc,
        _id: String(doc._id),
        id: doc.slug || doc.id || String(doc._id),
        slug: doc.slug || doc.id || String(doc._id),
        nameBn: doc.nameBn || '',
        nameEn: doc.nameEn || '',
        emoji: doc.emoji || '🍲',
        descriptionBn: doc.descriptionBn || '',
        cookTimeMin: Number(doc.cookTimeMin) || 30,
        servings: Number(doc.servings) || 2,
        difficulty: doc.difficulty || 'medium',
        sourceType: doc.sourceType || 'manual',
        isVerified: Boolean(doc.isVerified),
        image: doc.image || coverImages[0] || '',
        coverImages,
        ingredients: Array.isArray(doc.ingredients)
          ? doc.ingredients.map((ing: any) => {
              const s = ing.ingredientSlug || ing.itemId || ing.slug || '';
              const matched = ingMap.get(s);
              return {
                ingredientSlug: s,
                itemId: ing.itemId || s,
                nameBn: ing.nameBn || matched?.nameBn || s,
                nameEn: ing.nameEn || matched?.nameEn || '',
                qtyBn: ing.qtyBn || '',
                optional: Boolean(ing.optional),
                category: ing.category || matched?.category || '',
                emoji: ing.emoji || matched?.emoji || '',
                image: ing.image || matched?.image || '',
              };
            })
          : [],
      };
    });

    return NextResponse.json({
      success: true,
      data: items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      limit,
    });
  } catch (error: any) {
    console.error('[API recipes GET] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch recipes' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.nameBn || !body.nameBn.trim()) {
      return NextResponse.json(
        { success: false, error: 'রেসিপির বাংলা নাম (nameBn) আবশ্যক' },
        { status: 400 }
      );
    }

    const col = await getRecipesCol();

    // Generate slug if not provided
    let slug = (body.slug || '').trim().toLowerCase();
    if (!slug) {
      const latinPart = (body.nameEn || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      slug = latinPart || `recipe-${Date.now().toString(36)}`;
    }

    // Ensure unique slug
    const existing = await col.findOne({ slug });
    if (existing) {
      slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    }

    const now = new Date();
    const coverImages = Array.isArray(body.coverImages)
      ? body.coverImages.filter((img: any) => typeof img === 'string' && img.trim())
      : body.image
      ? [body.image]
      : [];

    let processedIngredients: any[] = [];
    if (Array.isArray(body.ingredients)) {
      const ingCol = await getIngredientsCol();
      const allIngs = await ingCol.find({}).project({ slug: 1, nameBn: 1, nameEn: 1 }).toArray();
      const nameToSlug = new Map<string, string>();
      for (const ing of allIngs) {
        if (ing.nameBn) nameToSlug.set(ing.nameBn.trim().toLowerCase(), ing.slug);
        if (ing.nameEn) nameToSlug.set(ing.nameEn.trim().toLowerCase(), ing.slug);
      }

      processedIngredients = body.ingredients.map((item: any) => {
        const nameBn = (item.nameBn || '').trim();
        let s = item.ingredientSlug || item.itemId || '';
        if (!s && nameBn) {
          s = nameToSlug.get(nameBn.toLowerCase()) || nameBn.toLowerCase().replace(/[^a-z0-9_-]/g, '-');
        }

        return {
          ingredientSlug: s,
          nameBn: nameBn || s,
          nameEn: (item.nameEn || '').trim(),
          qtyBn: (item.qtyBn || '').trim(),
          optional: Boolean(item.optional),
        };
      });
    }

    const newDoc = {
      slug,
      id: slug,
      nameBn: body.nameBn.trim(),
      nameEn: (body.nameEn || '').trim(),
      emoji: body.emoji || '🍲',
      descriptionBn: (body.descriptionBn || '').trim(),
      cookTimeMin: Number(body.cookTimeMin) || 30,
      servings: Number(body.servings) || 2,
      difficulty: body.difficulty || 'medium',
      sourceType: body.sourceType || 'manual',
      isVerified: Boolean(body.isVerified),
      averageRating: Number(body.averageRating) || 0,
      ratingCount: Number(body.ratingCount) || 0,
      image: body.image || coverImages[0] || '',
      coverImages,
      ingredients: processedIngredients,
      stepsBn: Array.isArray(body.stepsBn) ? body.stepsBn.filter((s: string) => s && s.trim()) : [],
      tipsBn: (body.tipsBn || '').trim(),
      videoQuery: (body.videoQuery || `${body.nameBn.trim()} রেসিপি`).trim(),
      videoUrl: body.videoUrl || '',
      nutrition: body.nutrition || null,
      createdAt: now,
      updatedAt: now,
    };

    const insertResult = await col.insertOne(newDoc);
    const createdId = slug;

    // Record sync change for mobile apps
    await recordSyncChange('recipe', createdId, 'create', {
      ...newDoc,
      _id: String(insertResult.insertedId),
    });

    return NextResponse.json({
      success: true,
      message: 'রেসিপি সফলভাবে তৈরি করা হয়েছে',
      data: {
        ...newDoc,
        _id: String(insertResult.insertedId),
      },
    }, { status: 201 });
  } catch (error: any) {
    console.error('[API recipes POST] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create recipe' },
      { status: 500 }
    );
  }
}

