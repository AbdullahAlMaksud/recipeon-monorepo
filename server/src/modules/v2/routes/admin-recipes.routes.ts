import { Hono } from 'hono';
import { adminRecipesController } from '../controllers/admin-recipes.controller';
import { adminAuthMiddleware } from '../utils/middleware';

const adminRecipesRoutes = new Hono();

// Apply admin authentication middleware to all admin recipe operations
adminRecipesRoutes.use('*', adminAuthMiddleware);

adminRecipesRoutes.patch('/recipes/:id/verification', (c) => adminRecipesController.setVerification(c));

export default adminRecipesRoutes;
