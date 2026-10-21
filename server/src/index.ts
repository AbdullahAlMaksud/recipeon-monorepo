import { serve } from '@hono/node-server';
import app, { initApp } from './app';

const port = Number(process.env.PORT ?? 8787);

await initApp();

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`Patil server running on http://localhost:${info.port}`);
});
