import { recipesRepository } from '../repositories/recipes.repository';
import type { RecipeListQuery } from '../validators/recipes.validator';
import type { V2Pagination, V2Recipe } from '../types';

export class RecipesService {
  async getRecipes(query: RecipeListQuery): Promise<{ items: V2Recipe[]; pagination: V2Pagination }> {
    const { items, total } = await recipesRepository.list(query);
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

  async getRecipeById(id: string): Promise<V2Recipe | null> {
    return recipesRepository.findById(id);
  }
}

export const recipesService = new RecipesService();
