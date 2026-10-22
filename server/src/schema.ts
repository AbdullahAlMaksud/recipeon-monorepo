import { z } from 'zod';

/* ------------------------------------------------------------------ */
/* Catalog (curated data we own — this is the product's real value)    */
/* ------------------------------------------------------------------ */

export const CategorySchema = z.union([
  z.enum([
    'vegetable',
    'leafy',
    'fish',
    'meat_egg',
    'lentil_grain',
    'staple',
    'grain',
    'legume',
    'seed_nut',
    'root',
    'herb',
    'seafood',
    'processed',
    'dairy',
    'fruit',
    'spice',
    'oil_fat',
    'condiment',
    'other',
    'baking',
  ]),
  z.string(),
]);
export type Category = z.infer<typeof CategorySchema>;

export const NutritionSchema = z.object({
  servingSize: z.string(),
  calories: z.number(),
  protein: z.number(),
  carbs: z.number(),
  fat: z.number(),
  fiber: z.number(),
  sodium: z.number(),
});
export type Nutrition = z.infer<typeof NutritionSchema>;

export const IngredientSchema = z.object({
  _id: z.string().optional(),
  slug: z.string().optional(),
  id: z.string(),
  nameBn: z.string().min(1),
  nameEn: z.string().min(1),
  category: CategorySchema,
  image: z.string().optional(),
  emoji: z.string().optional(),
  /** Pantry staples (oil, salt, onion…) are assumed available and never shown in the picker. */
  staple: z.boolean().optional(),
});
export type Ingredient = z.infer<typeof IngredientSchema>;

export const DifficultySchema = z.enum(['easy', 'medium', 'hard']);

export const CatalogRecipeSchema = z.object({
  _id: z.string().optional(),
  slug: z.string().optional(),
  id: z.string(),
  nameBn: z.string().min(1),
  nameEn: z.string().min(1),
  emoji: z.string().optional(),
  descriptionBn: z.string().min(1),
  cookTimeMin: z.number().int().positive(),
  servings: z.number().int().positive(),
  difficulty: DifficultySchema,
  /** Hosted image URL. */
  image: z.string().optional(),
  coverImages: z.array(z.string()).optional(),
  ingredients: z
    .array(
      z.object({
        ingredientSlug: z.string().optional(),
        itemId: z.string(),
        nameBn: z.string().optional(),
        nameEn: z.string().optional(),
        qtyBn: z.string(),
        optional: z.boolean().optional(),
        image: z.string().optional(),
        imageUrl: z.string().optional(),
      }),
    )
    .min(1),
  stepsBn: z.array(z.string().min(1)).min(2),
  tipsBn: z.string().optional(),
  /** Used to build a YouTube search link (we never let the AI invent video URLs). */
  videoQuery: z.string().min(1),
  nutrition: NutritionSchema.optional(),
});
export type CatalogRecipe = z.infer<typeof CatalogRecipeSchema>;

/* ------------------------------------------------------------------ */
/* API contract                                                        */
/* ------------------------------------------------------------------ */

export const SuggestRequestSchema = z.object({
  items: z.array(z.string().min(1).max(40)).min(1).max(40),
});
export type SuggestRequest = z.infer<typeof SuggestRequestSchema>;

export const IngredientStatusSchema = z.enum(['have', 'missing', 'staple']);

export const RecipeIngredientViewSchema = z.object({
  ingredientSlug: z.string().optional(),
  itemId: z.string().optional(),
  nameBn: z.string(),
  nameEn: z.string().optional(),
  image: z.string().optional(),
  imageUrl: z.string().optional(),
  qtyBn: z.string(),
  optional: z.boolean(),
  staple: z.boolean().optional(),
  status: IngredientStatusSchema,
});

export const SuggestedRecipeSchema = z.object({
  _id: z.string().optional(),
  slug: z.string().optional(),
  id: z.string(),
  source: z.enum(['catalog', 'ai']),
  nameBn: z.string(),
  nameEn: z.string(),
  emoji: z.string().optional(),
  descriptionBn: z.string(),
  cookTimeMin: z.number(),
  servings: z.number(),
  difficulty: DifficultySchema,
  image: z.string().optional(),
  coverImages: z.array(z.string()).optional(),
  ingredients: z.array(RecipeIngredientViewSchema),
  stepsBn: z.array(z.string()),
  tipsBn: z.string().optional(),
  videoUrl: z.string(),
  matchPercent: z.number().min(0).max(100),
  /** Names (Bangla) of required ingredients the user doesn't have. */
  missing: z.array(z.string()),
  reasonBn: z.string(),
  nutrition: NutritionSchema.optional(),
});
export type SuggestedRecipe = z.infer<typeof SuggestedRecipeSchema>;

export const SuggestResponseSchema = z.object({
  suggestions: z.array(SuggestedRecipeSchema),
  aiUsed: z.boolean(),
});
export type SuggestResponse = z.infer<typeof SuggestResponseSchema>;

/* ------------------------------------------------------------------ */
/* What we accept back from the model (validated, never trusted)       */
/* ------------------------------------------------------------------ */

export const AiIdeaSchema = z.object({
  nameBn: z.string().min(1),
  nameEn: z.string().optional(),
  descriptionBn: z.string().min(1),
  cookTimeMin: z.number().int().positive().max(480),
  servings: z.number().int().positive().max(20),
  ingredients: z
    .array(
      z.object({
        nameBn: z.string().min(1),
        qtyBn: z.string(),
        status: IngredientStatusSchema,
      }),
    )
    .min(2),
  stepsBn: z.array(z.string().min(1)).min(3).max(12),
  tipsBn: z.string().optional(),
});
export type AiIdea = z.infer<typeof AiIdeaSchema>;

export const AiOutputSchema = z.object({
  rankedRecipes: z
    .array(z.object({ recipeId: z.string(), reasonBn: z.string() }))
    .max(12),
  ideas: z.array(AiIdeaSchema).max(3),
});
export type AiOutput = z.infer<typeof AiOutputSchema>;
