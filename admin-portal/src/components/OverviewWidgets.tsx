'use client';

import React from 'react';
import type { Recipe, Ingredient, AiRecipeDoc } from '@/lib/types';
import { OverviewRecipesTable } from './OverviewRecipesTable';
import { OverviewAiRecipesTable } from './OverviewAiRecipesTable';
import { OverviewIngredientsTable } from './OverviewIngredientsTable';

export interface OverviewWidgetsProps {
  recipes: Recipe[];
  recipesTotal: number;
  aiRecipes: (AiRecipeDoc & { isPromoted?: boolean; isVerified?: boolean })[];
  aiRecipesTotal: number;
  ingredients: Ingredient[];
  ingredientsTotal: number;
  isLoadingRecipes: boolean;
  isLoadingAi: boolean;
  isLoadingIngredients: boolean;
  onOpenRecipeDetail: (recipe: Recipe) => void;
  onOpenEditRecipe: (recipe: Recipe) => void;
  onToggleRecipeVerify: (recipe: Recipe) => void;
  onPromoteAiRecipe: (aiRecipe: AiRecipeDoc) => Promise<void>;
  onEditAiRecipe: (aiRecipe: AiRecipeDoc) => void;
  isProcessingAiId: string | null;
  onOpenEditIngredient: (ingredient: Ingredient) => void;
  onOpenCreateIngredient: () => void;
  onOpenCreateRecipe: () => void;
}

export function OverviewWidgets({
  recipes,
  recipesTotal,
  aiRecipes,
  aiRecipesTotal,
  ingredients,
  ingredientsTotal,
  isLoadingRecipes,
  isLoadingAi,
  isLoadingIngredients,
  onOpenRecipeDetail,
  onOpenEditRecipe,
  onToggleRecipeVerify,
  onPromoteAiRecipe,
  onEditAiRecipe,
  isProcessingAiId,
  onOpenEditIngredient,
  onOpenCreateIngredient,
  onOpenCreateRecipe,
}: OverviewWidgetsProps) {
  return (
    <div className="space-y-6 px-4 lg:px-6">
      {/* Top Section: 2 Columns (Recipes Table + AI Recipes Table) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <OverviewRecipesTable
          recipes={recipes}
          recipesTotal={recipesTotal}
          isLoading={isLoadingRecipes}
          onOpenCreateRecipe={onOpenCreateRecipe}
          onToggleRecipeVerify={onToggleRecipeVerify}
          onOpenRecipeDetail={onOpenRecipeDetail}
          onOpenEditRecipe={onOpenEditRecipe}
        />
        <OverviewAiRecipesTable
          aiRecipes={aiRecipes}
          aiRecipesTotal={aiRecipesTotal}
          isLoading={isLoadingAi}
          onPromoteAiRecipe={onPromoteAiRecipe}
          onEditAiRecipe={onEditAiRecipe}
          isProcessingAiId={isProcessingAiId}
        />
      </div>

      {/* Bottom Section: Ingredients (Grid & Table View) */}
      <OverviewIngredientsTable
        ingredients={ingredients}
        ingredientsTotal={ingredientsTotal}
        isLoading={isLoadingIngredients}
        onOpenCreateIngredient={onOpenCreateIngredient}
        onOpenEditIngredient={onOpenEditIngredient}
      />
    </div>
  );
}

export { OverviewRecipesTable } from './OverviewRecipesTable';
export { OverviewAiRecipesTable } from './OverviewAiRecipesTable';
export { OverviewIngredientsTable } from './OverviewIngredientsTable';

export default OverviewWidgets;
