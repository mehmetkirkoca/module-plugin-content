import 'dotenv/config';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import Fastify from 'fastify';
import fjwt from '@fastify/jwt';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { db } from '../db/client.js';
import { PluginEventBus } from './lib/event-bus.js';
import { postsRoutes } from './api/posts.routes.js';
import { categoriesRoutes } from './api/categories.routes.js';
import { registerUserHandlers } from './handlers/user-updated.handler.js';
import type { AppContext } from '@module-cms/sdk';

const PORT        = parseInt(process.env.PLUGIN_PORT  ?? '4001', 10);
const JWT_SECRET  = process.env.JWT_SECRET             ?? 'dev-secret-change-in-production';
const REDIS_URL   = process.env.REDIS_URL              ?? 'redis://localhost:6379';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = dirname(__filename);

async function main() {
  console.info('[content] Running migrations...');
  await migrate(db, { migrationsFolder: join(__dirname, '../../db/migrations') });
  console.info('[content] Migrations complete');

  const eventBus = new PluginEventBus(REDIS_URL);
  await eventBus.initialize();

  const app = Fastify({ logger: { level: 'info' } });
  await app.register(fjwt, { secret: JWT_SECRET });

  const ctx: AppContext = {
    eventBus,
    coreApi: {
      async getUser()         { throw new Error('Not available in container plugin'); },
      async listUsers()       { throw new Error('Not available in container plugin'); },
      async checkPermission() { return { allowed: false }; },
      async getUserRoles()    { return []; },
    },
    db: {},
    settings: {
      async get()    { return null; },
      async set()    {},
      async getAll() { return {} as never; },
    },
    logger: {
      info:  (msg, data) => console.info(`[content] ${msg}`, data ?? ''),
      warn:  (msg, data) => console.warn(`[content] ${msg}`, data ?? ''),
      error: (msg, data) => console.error(`[content] ${msg}`, data ?? ''),
      debug: (msg, data) => console.debug(`[content] ${msg}`, data ?? ''),
    },
    config: { name: 'content', version: '1.0.0', runtime: 'container' },
    http:   { registerRoutes() {} },
  };

  registerUserHandlers(eventBus);

  await app.register(async (f) => { await postsRoutes(f, { ctx }); },       { prefix: '/api/v1/content/posts' });
  await app.register(async (f) => { await categoriesRoutes(f, { ctx }); }, { prefix: '/api/v1/content/categories' });

  app.get('/health', async () => ({ status: 'ok', plugin: 'content' }));

  await app.listen({ port: PORT, host: '0.0.0.0' });
  console.info(`[content] Listening on port ${PORT}`);

  const shutdown = async (signal: string) => {
    console.info(`[content] ${signal} — shutting down...`);
    await app.close();
    await eventBus.close();
    process.exit(0);
  };
  process.on('SIGTERM', () => { void shutdown('SIGTERM'); });
  process.on('SIGINT',  () => { void shutdown('SIGINT'); });
}

main().catch((err) => {
  console.error('[content] Fatal error:', err);
  process.exit(1);
});
