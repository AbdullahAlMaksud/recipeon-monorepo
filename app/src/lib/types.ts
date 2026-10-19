/** Mirrors server/src/schema.ts (API contract). Keep in sync when the server schema changes. */

export type Category = 'vegetable' | 'leafy' | 'fish' | 'meat_egg' | 'lentil_grain' | 'staple';

export type Ingredient = {
  id: string;
  nameBn: string;
  nameEn: string;
  category: Category;
  emoji: string;
};

export type Difficulty = 'easy' | 'medium' | 'hard';
export type IngredientStatus = 'have' | 'missing' | 'staple';

export type RecipeIngredient = {
  nameBn: string;
  qtyBn: string;
  optional: boolean;
  status: IngredientStatus;
};

export type SuggestedRecipe = {
  id: string;
  source: 'catalog' | 'ai';
  nameBn: string;
  nameEn: string;
  emoji: string;
  descriptionBn: string;
  cookTimeMin: number;
  servings: number;
  difficulty: Difficulty;
  image?: string;
  ingredients: RecipeIngredient[];
  stepsBn: string[];
  tipsBn?: string;
  videoUrl: string;
  matchPercent: number;
  missing: string[];
  reasonBn: string;
};

export type SuggestResponse = {
  suggestions: SuggestedRecipe[];
  aiUsed: boolean;
};
