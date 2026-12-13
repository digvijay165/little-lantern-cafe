// Cloudflare Workers entry. Static files (the built React app in dist/) are served by Workers
// static assets; only /api/* and /healthz reach this code (see wrangler.toml). The Express app runs
// unchanged through Cloudflare's Node.js HTTP compatibility, and PostgreSQL is reached through a
// Hyperdrive binding, which keeps database connections warm close to the database.
import { httpServerHandler } from 'cloudflare:node';
import db from './db.js';
import settings from './settings.js';
import { createApp } from './app.js';
import schema from './schema.sql';

db.useSchema(schema);

const PORT = 8080;
createApp().listen(PORT);
const handler = httpServerHandler({ port: PORT });

let ready = null;

export default {
  async fetch(request, env, ctx) {
    const { result, done } = await db.withRequestPool(async () => {
      ready ??= db.connect(env.HYPERDRIVE.connectionString, { perRequest: true }).catch(error => {
        ready = null; // try again on the next request
        throw error;
      });
      await ready;
      // Café details can be changed by the owner from any Worker instance, so re-read them.
      if (new URL(request.url).pathname.startsWith('/api/')) await settings.load(db);
      return handler.fetch(request, env, ctx);
    });
    ctx.waitUntil(done);
    return result;
  }
};
