import { Hono } from 'hono';
import { ratingsController } from '../controllers/ratings.controller';
import { v2RateLimit } from '../utils/middleware';

const ratingsRoutes = new Hono();

// Rate limit rating submissions to 30 requests per minute
ratingsRoutes.put('/:id/ratings/me', v2RateLimit(30, 60_000), (c) => ratingsController.submitRating(c));
ratingsRoutes.get('/:id/ratings/me', (c) => ratingsController.getMyRating(c));
ratingsRoutes.get('/:id/ratings/summary', (c) => ratingsController.getSummary(c));

export default ratingsRoutes;
