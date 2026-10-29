import { NextRequest, NextResponse } from 'next/server';
import { getRecipesCol, getIngredientsCol, recordSyncChange, buildIdFilter } from '@/lib/mongodb';


export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const col = await getRecipesCol();
    const doc = await col.findOne(buildIdFilter(id));

    if (!doc) {
      return NextResponse.json(
        { success: false, error: 'রেসিপি পাওয়া যায়নি' },
        { status: 404 }
      );
    }

    // Enrich ingredients with Bengali names from ingredients collection
    let enrichedIngredients: any[] = [];
    if (Array.isArray(doc.ingredients) && doc.ingredients.length > 0) {
      const ingCol = await getIngredientsCol();
      const slugs = doc.ingredients
        .map((i: any) => i.ingredientSlug || i.itemId || i.slug)
        .filter(Boolean);

      const ingMap = new Map<string, any>();
      if (slugs.length > 0) {
        const matched = await ingCol
          .find({
            $or: [{ slug: { $in: slugs } }, { id: { $in: slugs } }],
          })
          .toArray();

        for (const m of matched) {
          if (m.slug) ingMap.set(m.slug, m);
          if (m.id) ingMap.set(m.id, m);
        }
      }

      enrichedIngredients = doc.ingredients.map((item: any) => {
        const slug = item.ingredientSlug || item.itemId || item.slug || '';
        const matched = ingMap.get(slug);

        return {
          ingredientSlug: slug,
          itemId: item.itemId || slug,
          nameBn: item.nameBn || matched?.nameBn || slug,
          nameEn: item.nameEn || matched?.nameEn || '',
          qtyBn: item.qtyBn || '',
          optional: Boolean(item.optional),
          category: item.category || matched?.category || '',
          emoji: item.emoji || matched?.emoji || '',
          image: item.image || matched?.image || '',
        };
      });
    }

    const coverImages = Array.isArray(doc.coverImages) && doc.coverImages.length > 0
      ? doc.coverImages
      : doc.image
      ? [doc.image]
      : [];

    const recipeData = {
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
      ingredients: enrichedIngredients,
      stepsBn: Array.isArray(doc.stepsBn) ? doc.stepsBn : [],
      tipsBn: doc.tipsBn || '',
      videoQuery: doc.videoQuery || '',
      videoUrl: doc.videoUrl || '',
      nutrition: doc.nutrition || null,
    };

    return NextResponse.json({
      success: true,
      recipe: recipeData,
      data: recipeData,
    });
  } catch (error: any) {
    console.error('[API recipes/[id] GET] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch recipe' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const col = await getRecipesCol();
    const filter = buildIdFilter(id);

    const existing = await col.findOne(filter);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'রেসিপি পাওয়া যায়নি' },
        { status: 404 }
      );
    }

    const now = new Date();
    const coverImages = Array.isArray(body.coverImages)
      ? body.coverImages.filter((img: any) => typeof img === 'string' && img.trim())
      : body.image
      ? [body.image]
      : existing.coverImages || [];

    const updateFields: Record<string, any> = {
      updatedAt: now,
    };

    if (body.nameBn !== undefined) updateFields.nameBn = body.nameBn.trim();
    if (body.nameEn !== undefined) updateFields.nameEn = body.nameEn.trim();
    if (body.slug !== undefined && body.slug.trim()) updateFields.slug = body.slug.trim().toLowerCase();
    if (body.emoji !== undefined) updateFields.emoji = body.emoji;
    if (body.descriptionBn !== undefined) updateFields.descriptionBn = body.descriptionBn.trim();
    if (body.cookTimeMin !== undefined) updateFields.cookTimeMin = Number(body.cookTimeMin) || 0;
    if (body.servings !== undefined) updateFields.servings = Number(body.servings) || 1;
    if (body.difficulty !== undefined) updateFields.difficulty = body.difficulty;
    if (body.sourceType !== undefined) updateFields.sourceType = body.sourceType;
    if (body.isVerified !== undefined) updateFields.isVerified = Boolean(body.isVerified);
    updateFields.coverImages = coverImages;
    updateFields.image = body.image !== undefined ? body.image : (coverImages[0] || '');

    if (Array.isArray(body.ingredients)) {
      const ingCol = await getIngredientsCol();
      const allIngs = await ingCol.find({}).project({ slug: 1, nameBn: 1, nameEn: 1 }).toArray();
      const nameToSlug = new Map<string, string>();
      for (const ing of allIngs) {
        if (ing.nameBn) nameToSlug.set(ing.nameBn.trim().toLowerCase(), ing.slug);
        if (ing.nameEn) nameToSlug.set(ing.nameEn.trim().toLowerCase(), ing.slug);
      }

      updateFields.ingredients = body.ingredients.map((item: any) => {
        const nameBn = (item.nameBn || '').trim();
        let slug = item.ingredientSlug || item.itemId || '';
        if (!slug && nameBn) {
          slug = nameToSlug.get(nameBn.toLowerCase()) || nameBn.toLowerCase().replace(/[^a-z0-9_-]/g, '-');
        }

        return {
          ingredientSlug: slug,
          nameBn: nameBn || slug,
          nameEn: (item.nameEn || '').trim(),
          qtyBn: (item.qtyBn || '').trim(),
          optional: Boolean(item.optional),
        };
      });
    }

    if (Array.isArray(body.stepsBn)) updateFields.stepsBn = body.stepsBn.filter((s: string) => s && s.trim());
    if (body.tipsBn !== undefined) updateFields.tipsBn = body.tipsBn.trim();
    if (body.videoQuery !== undefined) updateFields.videoQuery = body.videoQuery.trim();
    if (body.videoUrl !== undefined) updateFields.videoUrl = body.videoUrl.trim();
    if (body.nutrition !== undefined) updateFields.nutrition = body.nutrition;

    const result = await col.findOneAndUpdate(
      filter,
      { $set: updateFields },
      { returnDocument: 'after' }
    );

    const updatedDoc = result || (await col.findOne(filter));
    const entityId = updatedDoc?.slug || updatedDoc?.id || id;

    // Record sync change
    await recordSyncChange('recipe', entityId, 'update', {
      ...updatedDoc,
      _id: String(updatedDoc?._id),
    });

    return NextResponse.json({
      success: true,
      message: 'রেসিপি সফলভাবে আপডেট করা হয়েছে',
      data: {
        ...updatedDoc,
        _id: String(updatedDoc?._id),
      },
    });
  } catch (error: any) {
    console.error('[API recipes/[id] PUT] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update recipe' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const col = await getRecipesCol();
    const filter = buildIdFilter(id);

    const existing = await col.findOne(filter);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'রেসিপি পাওয়া যায়নি' },
        { status: 404 }
      );
    }

    const entityId = existing.slug || existing.id || id;
    await col.deleteOne(filter);

    // Record deletion for sync
    await recordSyncChange('recipe', entityId, 'delete');

    return NextResponse.json({
      success: true,
      message: 'রেসিপি সফলভাবে ডিলিট করা হয়েছে',
      deletedId: entityId,
    });
  } catch (error: any) {
    console.error('[API recipes/[id] DELETE] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete recipe' },
      { status: 500 }
    );
  }
}
