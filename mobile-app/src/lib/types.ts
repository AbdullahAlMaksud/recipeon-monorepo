/** Mirrors MongoDB & server API schema contract */

export type Category =
  | 'vegetable'
  | 'leafy'
  | 'fish'
  | 'meat_egg'
  | 'lentil_grain'
  | 'staple'
  | 'grain'
  | 'legume'
  | 'seed_nut'
  | 'root'
  | 'herb'
  | 'seafood'
  | 'processed'
  | 'dairy'
  | 'fruit'
  | 'spice'
  | 'oil_fat'
  | 'condiment'
  | 'other'
  | 'baking'
  | (string & {});

export type Nutrition = {
  servingSize: string; // e.g. "১ পরিবেশন (প্রায় ১৫০ গ্রাম)"
  calories: number; // kcal
  protein: number; // g
  carbs: number; // g
  fat: number; // g
  fiber: number; // g
  sodium: number; // mg
};

export type Ingredient = {
  _id: string; // MongoDB ObjectId (24 hex characters)
  slug: string; // unique item identifier (e.g. "potato")
  id: string; // compatibility alias (= slug)
  nameBn: string;
  nameEn: string;
  category: Category;
  image?: string; // PNG image URL (optional)
  staple?: boolean;
};

export type Difficulty = 'easy' | 'medium' | 'hard';
export type IngredientStatus = 'have' | 'missing' | 'staple';

export type CatalogRecipeIngredient = {
  ingredientSlug: string;
  itemId?: string;
  nameBn?: string;
  nameEn?: string;
  image?: string;
  imageUrl?: string;
  qtyBn: string;
  optional?: boolean;
};

export type RecipeIngredient = {
  ingredientSlug?: string;
  itemId?: string;
  nameBn: string;
  nameEn?: string;
  image?: string;
  imageUrl?: string;
  qtyBn: string;
  optional: boolean;
  staple?: boolean;
  status: IngredientStatus;
};

export type CatalogRecipe = {
  _id: string;
  slug: string;
  id?: string;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  cookTimeMin: number;
  servings: number;
  difficulty: Difficulty;
  coverImages: string[];
  ingredients: CatalogRecipeIngredient[];
  stepsBn: string[];
  tipsBn?: string;
  videoQuery: string;
  nutrition?: Nutrition;
};

export type SuggestedRecipe = {
  _id: string;
  slug: string;
  id: string;
  source: 'catalog' | 'ai';
  sourceType?: 'manual' | 'ai';
  isVerified?: boolean;
  averageRating?: number;
  ratingCount?: number;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  cookTimeMin: number;
  servings: number;
  difficulty: Difficulty;
  coverImages: string[];
  image?: string;
  ingredients: RecipeIngredient[];
  stepsBn: string[];
  tipsBn?: string;
  videoUrl: string;
  matchPercent: number;
  missing: string[];
  reasonBn: string;
  nutrition?: Nutrition;
};

export type SuggestResponse = {
  suggestions: SuggestedRecipe[];
  aiUsed: boolean;
};

