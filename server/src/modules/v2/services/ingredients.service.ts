import { ingredientsRepository } from '../repositories/ingredients.repository';
import { recipesRepository } from '../repositories/recipes.repository';
import type { IngredientListQuery } from '../validators/ingredients.validator';
import type { V2Ingredient, V2Pagination } from '../types';

export class IngredientsService {
  async getIngredients(
    query: IngredientListQuery,
  ): Promise<{ items: V2Ingredient[]; pagination?: V2Pagination }> {
    const { items, total } = await ingredientsRepository.list(query);

    if (!query.paginate) {
      return { items };
    }

    const totalPages = Math.ceil(total / query.limit) || 1;
    const pagination: V2Pagination = {
      total,
      page: query.page,
      limit: query.limit,
      totalPages,
      hasNextPage: query.page * query.limit < total,
      hasPrevPage: query.page > 1,
    };

    return { items, pagination };
  }

  async getIngredientById(id: string): Promise<{ ingredient: V2Ingredient; usedInRecipesCount?: number } | null> {
    const ingredient = await ingredientsRepository.findById(id);
    if (!ingredient) return null;

    // Count how many recipes use this ingredient to assist offline navigation
    const { total } = await recipesRepository.list({
      page: 1,
      limit: 1,
      sourceType: 'all',
      isVerified: 'all',
      sortBy: 'name',
      sortOrder: 'asc',
      ingredients: ingredient.id,
    });

    return {
      ingredient,
      usedInRecipesCount: total,
    };
  }
}

export const ingredientsService = new IngredientsService();
