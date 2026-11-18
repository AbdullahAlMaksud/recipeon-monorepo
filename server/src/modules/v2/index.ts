import { Hono } from 'hono';
import syncRoutes from './routes/sync.routes';
import recipesRoutes from './routes/recipes.routes';
import ingredientsRoutes from './routes/ingredients.routes';
import ratingsRoutes from './routes/ratings.routes';
import adminRecipesRoutes from './routes/admin-recipes.routes';
import { getImageBaseUrl } from './utils/image';
import { jsonSuccess } from './utils/response';
import type { AppConfig } from './types';

const v2App = new Hono();

// V2 Root endpoint: metadata and API discovery
v2App.get('/', (c) => {
  return c.json({
    ok: true,
    version: '2.0.0',
    description: 'Rannabanna (রান্নাবান্না) V2 Modular Mobile API',
    endpoints: {
      config: '/api/v2/config',
      syncBundle: '/api/v2/sync/bundle',
      syncBootstrap: '/api/v2/sync/bootstrap',
      syncChanges: '/api/v2/sync/changes?cursor={cursor}',
      recipes: '/api/v2/recipes',
      recipeDetails: '/api/v2/recipes/:id',
      recipeRating: '/api/v2/recipes/:id/ratings/me',
      recipeRatingSummary: '/api/v2/recipes/:id/ratings/summary',
      ingredients: '/api/v2/ingredients',
      ingredientDetails: '/api/v2/ingredients/:id',
      adminVerification: '/api/v2/admin/recipes/:id/verification',
    },
  });
});

// App Configuration endpoint
v2App.get('/config', (c) => {
  const config: AppConfig = {
    imageBaseUrl: getImageBaseUrl(),
    schemaVersion: 2,
    minAppVersion: '1.0.0',
    serverTime: new Date().toISOString(),
  };
  return jsonSuccess(c, config);
});

// Mount child routes under their dedicated namespaces
v2App.route('/sync', syncRoutes);
v2App.route('/recipes', ratingsRoutes); // mounts /recipes/:id/ratings/me
v2App.route('/recipes', recipesRoutes); // mounts /recipes and /recipes/:id
v2App.route('/ingredients', ingredientsRoutes);
v2App.route('/admin', adminRecipesRoutes);

import { onAiRecipeSaved } from '../../db';
import { syncRepository } from './repositories/sync.repository';

// Register hook to track AI recipes saved through V1 /suggest
onAiRecipeSaved(async (doc) => {
  try {
    await syncRepository.recordChange('recipe', doc.recipeId, 'create', {
      ...doc,
      sourceType: 'ai',
      isVerified: false,
      averageRating: 0,
      ratingCount: 0,
    });
  } catch (err) {
    console.warn('[v2] Failed to record AI recipe change:', (err as Error).message);
  }
});

export default v2App;

