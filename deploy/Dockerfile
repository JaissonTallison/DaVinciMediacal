FROM node:24-bookworm-slim AS base
RUN npm install -g pnpm@11.21.0
WORKDIR /app

FROM base AS manifests
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/

# Cada app instala só as próprias dependências, para a imagem ficar menor.
FROM manifests AS api-build
RUN pnpm install --frozen-lockfile --filter api
COPY apps/api apps/api
# O generate não conecta no banco; a URL só precisa existir.
RUN cd apps/api \
  && DATABASE_URL=postgresql://build:build@localhost:5432/build node_modules/.bin/prisma generate \
  && node_modules/.bin/nest build

FROM manifests AS web-build
RUN pnpm install --frozen-lockfile --filter web
ARG NEXT_PUBLIC_API_URL
RUN test -n "$NEXT_PUBLIC_API_URL"
COPY apps/web apps/web
RUN cd apps/web && NEXT_OUTPUT=standalone node_modules/.bin/next build

FROM api-build AS api
ENV NODE_ENV=production
WORKDIR /app/apps/api
USER node
CMD ["sh", "-c", "node_modules/.bin/prisma migrate deploy && exec node dist/src/main.js"]

FROM node:24-bookworm-slim AS web
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3120
WORKDIR /app
COPY --from=web-build --chown=node:node /app/apps/web/.next/standalone ./
COPY --from=web-build --chown=node:node /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=web-build --chown=node:node /app/apps/web/public ./apps/web/public
USER node
CMD ["node", "apps/web/server.js"]
