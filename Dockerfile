FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.12.0 --activate
WORKDIR /app

FROM base AS deps
COPY pnpm-lock.yaml package.json pnpm-workspace.yaml .npmrc ./
COPY packages/sdk/package.json     ./packages/sdk/
COPY plugins/content/package.json  ./plugins/content/
RUN pnpm install --frozen-lockfile

FROM deps AS builder
COPY packages/sdk    ./packages/sdk
COPY plugins/content ./plugins/content
RUN pnpm --filter @module-cms/sdk build
RUN pnpm --filter @module-cms/plugin-content build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/node_modules                  ./node_modules
COPY --from=builder /app/packages/sdk/dist             ./packages/sdk/dist
COPY --from=builder /app/packages/sdk/package.json     ./packages/sdk/package.json
COPY --from=builder /app/plugins/content/dist          ./plugins/content/dist
COPY --from=builder /app/plugins/content/db            ./plugins/content/db
COPY --from=builder /app/plugins/content/package.json  ./plugins/content/package.json
ENV NODE_ENV=production
WORKDIR /app/plugins/content
EXPOSE 4001
CMD ["node", "dist/src/server.js"]
