import { z } from 'zod';

export const RecipeListQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? Math.max(1, parseInt(val, 10) || 1) : 1)),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? Math.max(1, Math.min(100, parseInt(val, 10) || 20)) : 20)),
  search: z.string().trim().max(100).optional(),
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(50).optional(),
  sourceType: z.enum(['manual', 'ai', 'all']).optional().default('all'),
  isVerified: z.enum(['true', 'false', 'all']).optional().default('all'),
  sortBy: z.enum(['name', 'time', 'rating', 'createdAt', 'difficulty']).optional().default('name'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
  ingredients: z.string().trim().max(300).optional(),
});

export type RecipeListQuery = z.infer<typeof RecipeListQuerySchema>;

export const RecipeIdParamSchema = z.object({
  id: z.string().trim().min(1, 'Recipe ID cannot be empty').max(100),
});
