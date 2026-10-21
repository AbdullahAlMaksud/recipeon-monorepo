import { getRequestListener } from '@hono/node-server';
import app from './app';

export const config = {
  runtime: 'nodejs',
};

const nodeListener = getRequestListener(app.fetch);

export default function handler(req: any, res: any) {
  if (res && typeof res.writeHead === 'function') {
    return nodeListener(req, res);
  }
  return app.fetch(req);
}
