import type { FastifyInstance } from 'fastify';
import type { AppContext } from '@module-cms/sdk';
export declare function categoriesRoutes(app: FastifyInstance, opts: {
    ctx: AppContext;
}): Promise<void>;
