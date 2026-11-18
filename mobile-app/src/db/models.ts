import type { Category, Difficulty, Nutrition } from '@/lib/types';

/**
 * Local SQLite representation of an Ingredient record.
 */
export interface LocalIngredient {
  id: string; // stable identifier / slug
  slug: string;
  nameBn: string;
  nameEn: string;
  category: Category;
  image?: string; // relative image key, e.g. "/image/egg/egg.png"
  emoji?: string;
  staple: boolean;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

/**
 * Local SQLite representation of a Recipe record.
 */
export interface LocalRecipe {
  id: string; // stable identifier / slug
  slug: string;
  nameBn: string;
  nameEn?: string;
  descriptionBn: string;
  cookTimeMin: number;
  servings: number;
  difficulty: Difficulty;
  sourceType: 'manual' | 'ai';
  isVerified: boolean;
  averageRating: number;
  ratingCount: number;
  image?: string; // relative image key, e.g. "/image/recipe/egg-curry.png"
  coverImages: string[];
  stepsBn: string[];
  tipsBn?: string;
  videoUrl?: string;
  nutrition?: Nutrition;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

/**
 * Normalized relation between a Recipe and an Ingredient in SQLite.
 */
export interface LocalRecipeIngredient {
  recipeId: string;
  ingredientId: string;
  qtyBn: string;
  optional: boolean;
  staple: boolean;
}

/**
 * Local sync metadata tracking cursor, bootstrap state, and schema version.
 */
export interface LocalSyncMetadata {
  key: string;
  lastCursor: string | null;
  lastUpdatedSince: string | null;
  schemaVersion: number;
  bootstrapComplete: boolean;
  lastSyncAt: string | null;
  imageBaseUrl: string | null;
  metadataJson: string | null;
}

export interface BundleRecipeIngredientRef {
  ingredientId: string;
  qtyBn: string;
  optional: boolean;
  staple: boolean;
}

export interface BundleRecipeDto {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  cookTimeMin: number;
  servings: number;
  difficulty: Difficulty;
  sourceType: 'manual' | 'ai';
  isVerified: boolean;
  averageRating: number;
  ratingCount: number;
  image: string | null;
  coverImages: string[];
  ingredientRefs: BundleRecipeIngredientRef[];
  stepsBn: string[];
  tipsBn?: string;
  videoUrl?: string;
  nutrition?: Nutrition;
  updatedAt: string;
  deletedAt: string | null;
}

export interface BundleIngredientDto {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  category: Category;
  image: string | null;
  staple: boolean;
  updatedAt: string;
  deletedAt: string | null;
}

export interface BundleSyncMetadataDto {
  serverTime: string;
  schemaVersion: number;
  totalRecipes: number;
  totalIngredients: number;
  isIncremental: boolean;
}

export interface BundleResponseData {
  recipes: BundleRecipeDto[];
  ingredients: BundleIngredientDto[];
  deletedRecipeIds: string[];
  deletedIngredientIds: string[];
  metadata: BundleSyncMetadataDto;
}

export interface AppConfigData {
  imageBaseUrl: string;
  schemaVersion: number;
  minAppVersion?: string;
  serverTime: string;
}

/**
 * Device-level rating record stored in SQLite.
 */
export interface LocalRating {
  recipeId: string;
  installationId: string;
  rating: number;
  userRating?: number;
  averageRating?: number;
  ratingCount?: number;
  isPendingSync: boolean;
  syncedAt?: string | null;
  updatedAt: string;
}

/**
 * Metadata for cached/persisted images in SQLite.
 */
export interface LocalImageMetadata {
  imageKey: string;
  version?: string | null;
  localUri?: string | null;
  downloadStatus: 'idle' | 'downloading' | 'completed' | 'failed';
  fileSize?: number | null;
  lastVerifiedAt?: string | null;
  updatedAt: string;
}

/**
 * Server V2 DTOs (Data Transfer Objects)
 */
export interface V2RecipeIngredientDto {
  ingredientId?: string;
  ingredientSlug?: string;
  nameBn?: string;
  nameEn?: string;
  qtyBn?: string;
  optional?: boolean;
  staple?: boolean;
  image?: string;
  imageUrl?: string;
}

export interface V2RecipeDto {
  id?: string;
  _id?: string;
  slug?: string;
  recipeId?: string;
  nameBn: string;
  nameEn?: string;
  descriptionBn?: string;
  description?: string;
  cookTimeMin?: number;
  time?: number;
  servings?: number;
  difficulty?: Difficulty;
  sourceType?: 'manual' | 'ai';
  source?: 'catalog' | 'ai';
  isVerified?: boolean;
  averageRating?: number;
  ratingCount?: number;
  image?: string;
  imageUrl?: string;
  coverImage?: string;
  coverImages?: string[];
  ingredients?: V2RecipeIngredientDto[];
  stepsBn?: string[];
  steps?: string[];
  tipsBn?: string;
  tips?: string;
  videoUrl?: string;
  nutrition?: Nutrition;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface V2IngredientDto {
  id?: string;
  _id?: string;
  slug?: string;
  nameBn: string;
  nameEn?: string;
  category: Category;
  image?: string;
  imageUrl?: string;
  emoji?: string;
  staple?: boolean;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface V2CategoryDto {
  id: string;
  name: string;
  count: number;
}

export interface V2BootstrapData {
  recipes: V2RecipeDto[];
  ingredients: V2IngredientDto[];
  categories: V2CategoryDto[];
  recipeIngredients: {
    recipeId: string;
    ingredientId: string;
    qtyBn: string;
    optional: boolean;
    staple: boolean;
  }[];
  metadata: {
    cursor: string;
    serverTime: string;
    totalRecipes: number;
    totalIngredients: number;
    schemaVersion: number;
    isComplete: boolean;
    nextPage: number | null;
  };
}

export interface V2ChangeItem {
  seq: number;
  entityType: 'recipe' | 'ingredient';
  entityId: string;
  operation: 'create' | 'update' | 'delete';
  data: Partial<V2RecipeDto> & Partial<V2IngredientDto> & { deletedAt?: string };
  timestamp: string;
}

export interface V2ChangesData {
  changes: V2ChangeItem[];
  nextCursor: string;
  hasMore: boolean;
  serverTime: string;
}

/**
 * Local-only user saved recipe record
 */
export interface LocalSavedRecipe {
  recipeId: string;
  savedAt: string;
  notes?: string;
  snapshotJson?: string;
}

/**
 * Local-only user recipe history record
 */
export interface LocalRecipeHistory {
  id: string;
  recipeId: string;
  viewedAt: string;
  actionType: 'view' | 'cook';
  snapshotJson?: string;
}

