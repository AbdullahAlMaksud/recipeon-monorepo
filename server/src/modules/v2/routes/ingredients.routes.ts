import { Hono } from 'hono';
import { ingredientsController } from '../controllers/ingredients.controller';

const ingredientsRoutes = new Hono();

ingredientsRoutes.get('/', (c) => ingredientsController.list(c));
ingredientsRoutes.get('/:id', (c) => ingredientsController.getById(c));

export default ingredientsRoutes;
