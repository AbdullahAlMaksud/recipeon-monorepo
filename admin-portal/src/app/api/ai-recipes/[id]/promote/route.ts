import { NextRequest, NextResponse } from 'next/server';
import { getAiRecipesCol, getRecipesCol, recordSyncChange } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';


export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));

    const [aiCol, recipesCol] = await Promise.all([
      getAiRecipesCol(),
      getRecipesCol(),
    ]);

    const conditions: any[] = [{ recipeId: id }, { id }];
    if (ObjectId.isValid(id)) {
      conditions.push({ _id: new ObjectId(id) });
    }

    const aiDoc = await aiCol.findOne({ $or: conditions });
    if (!aiDoc && !body.nameBn) {
      return NextResponse.json(
        { success: false, error: 'AI রেসিপি পাওয়া যায়নি' },
        { status: 404 }
      );
    }

    const recipeId = aiDoc?.recipeId || id;
    const now = new Date();

    // Transform AI ingredients to full recipe ingredient format
    const transformedIngredients = (body.ingredients || aiDoc?.ingredients || []).map((ing: any) => ({
      ingredientSlug: ing.ingredientSlug || ing.itemId || ing.nameBn || '',
      itemId: ing.itemId || ing.ingredientSlug || ing.nameBn || '',
      nameBn: ing.nameBn || '',
      nameEn: ing.nameEn || '',
      qtyBn: ing.qtyBn || '',
      optional: Boolean(ing.optional),
      staple: Boolean(ing.staple || ing.status === 'staple'),
      image: ing.image || '',
    }));

    const coverImages = body.coverImages || (body.image ? [body.image] : []) || (aiDoc?.image ? [aiDoc.image] : []);

    const recipeData = {
      slug: recipeId,
      id: recipeId,
      nameBn: (body.nameBn || aiDoc?.nameBn || '').trim(),
      nameEn: (body.nameEn || aiDoc?.nameEn || '').trim(),
      emoji: body.emoji || '✨',
      descriptionBn: (body.descriptionBn || aiDoc?.descriptionBn || '').trim(),
      cookTimeMin: Number(body.cookTimeMin || aiDoc?.cookTimeMin || 30),
      servings: Number(body.servings || aiDoc?.servings || 2),
      difficulty: body.difficulty || aiDoc?.difficulty || 'easy',
      sourceType: 'ai',
      isVerified: true,
      averageRating: 0,
      ratingCount: 0,
      image: body.image || aiDoc?.image || coverImages[0] || '',
      coverImages,
      ingredients: transformedIngredients,
      stepsBn: body.stepsBn || aiDoc?.stepsBn || [],
      tipsBn: (body.tipsBn || aiDoc?.tipsBn || '').trim(),
      videoQuery: (body.videoQuery || `${(body.nameBn || aiDoc?.nameBn || '').trim()} রেসিপি`).trim(),
      videoUrl: body.videoUrl || aiDoc?.videoUrl || '',
      updatedAt: now,
    };

    // Upsert into main recipes collection
    await recipesCol.updateOne(
      { $or: [{ slug: recipeId }, { id: recipeId }] },
      {
        $set: recipeData,
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    // Record sync change for mobile clients
    await recordSyncChange('recipe', recipeId, 'create', recipeData);

    return NextResponse.json({
      success: true,
      message: 'AI রেসিপি সফলভাবে ভেরিফাই ও মেইন রেসিপি তালিকায় যুক্ত করা হয়েছে',
      data: recipeData,
    });
  } catch (error: any) {
    console.error('[API ai-recipes/[id]/promote POST] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'AI রেসিপি ভেরিফাই করতে ব্যর্থ হয়েছে' },
      { status: 500 }
    );
  }
}
