import { z } from 'zod';

export const IngredientListQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? Math.max(1, parseInt(val, 10) || 1) : 1)),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? Math.max(1, Math.min(200, parseInt(val, 10) || 50)) : 50)),
  paginate: z
    .string()
    .optional()
    .transform((val) => val !== 'false'),
  search: z.string().trim().max(100).optional(),
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(50).optional(),
  staple: z.enum(['true', 'false', 'all']).optional().default('all'),
  sortBy: z.enum(['nameBn', 'nameEn', 'category']).optional().default('category'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
});

export type IngredientListQuery = z.infer<typeof IngredientListQuerySchema>;

export const IngredientIdParamSchema = z.object({
  id: z.string().trim().min(1, 'Ingredient ID cannot be empty').max(100),
});
