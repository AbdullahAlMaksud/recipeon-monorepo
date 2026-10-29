export interface RecipeIngredientItem {
  ingredientSlug?: string;
  itemId?: string;
  nameBn: string;
  nameEn?: string;
  qtyBn: string;
  optional?: boolean;
  staple?: boolean;
  image?: string;
  imageUrl?: string;
  status?: 'have' | 'missing' | 'staple';
}

export interface NutritionInfo {
  servingSize?: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
  sodium?: number;
}

export interface Recipe {
  _id?: string;
  id?: string;
  slug: string;
  nameBn: string;
  nameEn?: string;
  emoji?: string;
  descriptionBn: string;
  cookTimeMin: number;
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  sourceType?: 'ai' | 'manual';
  isVerified?: boolean;
  averageRating?: number;
  ratingCount?: number;
  image?: string;
  imageUrl?: string;
  coverImage?: string;
  coverImages?: string[];
  ingredients: RecipeIngredientItem[];
  stepsBn: string[];
  tipsBn?: string;
  videoQuery?: string;
  videoUrl?: string;
  nutrition?: NutritionInfo | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface Ingredient {
  _id?: string;
  id?: string;
  slug: string;
  nameBn: string;
  nameEn?: string;
  category: string;
  image?: string;
  imageUrl?: string;
  emoji?: string;
  staple?: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface AiRecipeDoc {
  _id?: string;
  recipeId: string;
  nameBn: string;
  nameEn?: string;
  descriptionBn: string;
  cookTimeMin: number;
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  ingredients: Array<{
    nameBn: string;
    qtyBn: string;
    status: 'have' | 'missing' | 'staple';
    optional?: boolean;
  }>;
  stepsBn: string[];
  tipsBn?: string;
  videoUrl?: string;
  matchPercent?: number;
  missing?: string[];
  reasonBn?: string;
  selectedIngredients?: string[];
  createdAt: string | Date;
  isVerified?: boolean;
}

export interface PortalStats {
  totalRecipes: number;
  verifiedRecipes: number;
  unverifiedRecipes: number;
  aiRecipesCount: number;
  aiDraftsCount: number;
  totalIngredients: number;
  stapleIngredients: number;
}
