import type { PluginManifest } from '@module-cms/sdk';

const manifest: PluginManifest = {
  name:    'content',
  version: '1.0.0',
  runtime: 'container',
  communication: { external: 'event-or-core-api-only', internal: 'grpc' },
  upstream: 'http://plugin-content:4001',
  upstreamPrefix: '/api/v1/content',

  subscribes: ['core:user:created:v1', 'core:user:updated:v1'],
  publishes:  ['content:post:saved:v1', 'content:post:published:v1'],

  adminPages: [
    { path: '/content/posts',      component: 'content-posts-page',      label: 'Posts' },
    { path: '/content/categories', component: 'content-categories-page', label: 'Categories' },
  ],
};

export default manifest;
