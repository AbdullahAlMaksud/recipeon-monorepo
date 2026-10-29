import { NextResponse } from 'next/server';
import { getRecipesCol, getIngredientsCol, getAiRecipesCol } from '@/lib/mongodb';


export async function GET() {
  try {
    const [recipesCol, ingredientsCol, aiRecipesCol] = await Promise.all([
      getRecipesCol(),
      getIngredientsCol(),
      getAiRecipesCol(),
    ]);

    const [
      totalRecipes,
      verifiedRecipes,
      unverifiedRecipes,
      aiRecipesCount,
      aiDraftsCount,
      totalIngredients,
      stapleIngredients,
    ] = await Promise.all([
      recipesCol.countDocuments({}),
      recipesCol.countDocuments({ isVerified: true }),
      recipesCol.countDocuments({ isVerified: { $ne: true } }),
      recipesCol.countDocuments({
        $or: [
          { sourceType: 'ai' },
          { source: 'ai' },
          { isAi: true },
          { slug: { $regex: '^ai-' } },
        ],
      }),
      aiRecipesCol.countDocuments({}),
      ingredientsCol.countDocuments({}),
      ingredientsCol.countDocuments({
        $or: [
          { staple: true },
          { staple: { $ne: false }, category: 'staple' },
        ],
      }),
    ]);

    return NextResponse.json({
      success: true,
      stats: {
        totalRecipes,
        verifiedRecipes,
        unverifiedRecipes,
        aiRecipesCount,
        aiDraftsCount,
        totalIngredients,
        stapleIngredients,
      },
    });
  } catch (error: any) {
    console.error('[API stats] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch portal stats' },
      { status: 500 }
    );
  }
}
