import { Hono } from 'hono';
import { recipesController } from '../controllers/recipes.controller';

const recipesRoutes = new Hono();

recipesRoutes.get('/', (c) => recipesController.list(c));
recipesRoutes.get('/:id', (c) => recipesController.getById(c));

export default recipesRoutes;
