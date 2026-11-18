import type { Nutrition } from '../../../schema';

export type SourceType = 'manual' | 'ai';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface V2RecipeIngredient {
  ingredientId: string;
  ingredientSlug?: string;
  nameBn?: string;
  nameEn?: string;
  qtyBn: string;
  optional: boolean;
  staple: boolean;
  image?: string;
  imageUrl?: string;
}

export interface V2Recipe {
  _id?: string;
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  emoji?: string;
  descriptionBn: string;
  cookTimeMin: number;
  servings: number;
  difficulty: Difficulty;
  sourceType: SourceType;
  isVerified: boolean;
  averageRating: number;
  ratingCount: number;
  image?: string | null;
  imageUrl?: string;
  coverImage?: string;
  coverImages: string[];
  ingredients: V2RecipeIngredient[];
  stepsBn: string[];
  tipsBn?: string;
  videoQuery?: string;
  videoUrl?: string;
  nutrition?: Nutrition;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface BundleRecipeIngredientRef {
  ingredientId: string;
  qtyBn: string;
  optional: boolean;
  staple: boolean;
}

export interface BundleRecipe {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  cookTimeMin: number;
  servings: number;
  difficulty: Difficulty;
  sourceType: SourceType;
  isVerified: boolean;
  averageRating: number;
  ratingCount: number;
  image: string | null;         // key only
  coverImages: string[];        // key-only array
  ingredientRefs: BundleRecipeIngredientRef[];
  stepsBn: string[];
  tipsBn?: string;
  videoUrl?: string;
  nutrition?: Nutrition;
  updatedAt: string;
  deletedAt: string | null;
}

export interface BundleIngredient {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  category: string;
  image: string | null;         // key only
  staple: boolean;
  updatedAt: string;
  deletedAt: string | null;
}

export interface BundleSyncMetadata {
  serverTime: string;
  schemaVersion: number;
  totalRecipes: number;
  totalIngredients: number;
  isIncremental: boolean;
}

export interface BundleResponse {
  recipes: BundleRecipe[];
  ingredients: BundleIngredient[];
  deletedRecipeIds: string[];
  deletedIngredientIds: string[];
  metadata: BundleSyncMetadata;
}

export interface AppConfig {
  imageBaseUrl: string;
  schemaVersion: number;
  minAppVersion?: string;
  serverTime: string;
}

export interface V2Ingredient {
  _id?: string;
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  category: string;
  image?: string;
  imageUrl?: string;
  emoji?: string;
  staple: boolean;
  recipeCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface V2Category {
  id: string;
  name: string;
  count: number;
}

export interface V2RecipeIngredientRelation {
  recipeId: string;
  ingredientId: string;
  qtyBn: string;
  optional: boolean;
  staple: boolean;
}

export interface V2Rating {
  _id?: string;
  recipeId: string;
  installationId: string;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface V2RatingSummary {
  recipeId: string;
  averageRating: number;
  ratingCount: number;
  myRating?: number | null;
  userRating?: number | null;
  updatedAt?: string;
}

export type SyncOperation = 'create' | 'update' | 'delete';
export type SyncEntityType = 'recipe' | 'ingredient' | 'category' | 'relationship';

export interface SyncChange<T = any> {
  seq: number;
  entityType: SyncEntityType;
  entityId: string;
  operation: SyncOperation;
  data?: T;
  timestamp: string;
}

export interface SyncMetadata {
  cursor: string;
  serverTime: string;
  totalRecipes: number;
  totalIngredients: number;
  schemaVersion: number;
  isComplete?: boolean;
  nextPage?: number | null;
}

export interface BootstrapResponse {
  recipes: V2Recipe[];
  ingredients: V2Ingredient[];
  categories: V2Category[];
  recipeIngredients: V2RecipeIngredientRelation[];
  metadata: SyncMetadata;
  pagination?: V2Pagination;
}

export interface ChangesResponse {
  changes: SyncChange[];
  nextCursor: string;
  hasMore: boolean;
  serverTime: string;
}

export interface V2Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface V2SuccessResponse<T> {
  success: true;
  data: T;
  pagination?: V2Pagination;
}

export interface V2ErrorDetail {
  field?: string;
  message: string;
}

export interface V2ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: V2ErrorDetail[];
    requiresBootstrap?: boolean;
  };
}

