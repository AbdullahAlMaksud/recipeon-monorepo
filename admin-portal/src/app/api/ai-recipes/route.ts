import { NextRequest, NextResponse } from 'next/server';
import { getAiRecipesCol, getRecipesCol } from '@/lib/mongodb';


export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get('search') || searchParams.get('q') || '').trim();

    const [aiCol, recipesCol] = await Promise.all([
      getAiRecipesCol(),
      getRecipesCol(),
    ]);

    const filter: Record<string, any> = {};
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [
        { nameBn: { $regex: regex } },
        { nameEn: { $regex: regex } },
        { recipeId: { $regex: regex } },
      ];
    }

    const aiDocs = await aiCol.find(filter).sort({ createdAt: -1 }).limit(100).toArray();

    // Cross-check with main recipes collection to see if already promoted or verified
    const recipeIds = aiDocs.map((d: any) => d.recipeId).filter(Boolean);
    const mainDocs = await recipesCol.find({
      $or: [
        { slug: { $in: recipeIds } },
        { id: { $in: recipeIds } },
      ],
    }).toArray();

    const mainRecipeMap = new Map<string, any>();
    for (const m of mainDocs) {
      if (m.slug) mainRecipeMap.set(m.slug, m);
      if (m.id) mainRecipeMap.set(m.id, m);
    }

    const enriched = aiDocs.map((doc: any) => {
      const mainMatch = mainRecipeMap.get(doc.recipeId);
      return {
        ...doc,
        _id: String(doc._id),
        id: doc.recipeId,
        isPromoted: Boolean(mainMatch),
        isVerified: mainMatch ? Boolean(mainMatch.isVerified) : false,
      };
    });

    return NextResponse.json({
      success: true,
      data: enriched,
      total: enriched.length,
    });
  } catch (error: any) {
    console.error('[API ai-recipes GET] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch AI recipes' },
      { status: 500 }
    );
  }
}
