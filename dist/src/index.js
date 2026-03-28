import { postsRoutes } from './api/posts.routes.js';
import { categoriesRoutes } from './api/categories.routes.js';
import { registerUserHandlers } from './handlers/user-updated.handler.js';
const plugin = {
    name: 'content',
    version: '1.0.0',
    async register(ctx) {
        registerUserHandlers(ctx.eventBus);
        ctx.http.registerRoutes('/api/v1/content/posts', (app, _opts, done) => {
            void postsRoutes(app, { ctx }).then(done).catch(done);
        });
        ctx.http.registerRoutes('/api/v1/content/categories', (app, _opts, done) => {
            void categoriesRoutes(app, { ctx }).then(done).catch(done);
        });
        ctx.logger.info('Content plugin registered');
    },
};
export default plugin;
//# sourceMappingURL=index.js.map