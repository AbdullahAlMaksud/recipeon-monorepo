import { Hono } from 'hono';
import { syncController } from '../controllers/sync.controller';

const syncRoutes = new Hono();

syncRoutes.get('/bootstrap', (c) => syncController.bootstrap(c));
syncRoutes.get('/changes', (c) => syncController.changes(c));

export default syncRoutes;
