# syntax=docker/dockerfile:1
# Multi-stage build: deps -> test -> runtime. The runtime image runs as the non-root "node" user.

FROM node:25-alpine AS base
WORKDIR /app
RUN apk upgrade --no-cache

# Stage 1: production dependencies only, installed exactly from the lockfile
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts

# Stage 2: test environment (ISO/IEC/IEEE 29119) - run with: docker build --target test .
FROM base AS test
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
RUN npm run lint && npm run test:ci

# Stage 3: runtime image - no dev dependencies, no npm, no source tests
FROM base AS runtime
ENV NODE_ENV=production PORT=3000
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn* /usr/local/bin/yarn*
COPY --from=deps --chown=root:root /app/node_modules ./node_modules
COPY --chown=root:root package.json ./
COPY --chown=root:root src ./src
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://localhost:3000/health || exit 1
CMD ["node", "src/server.js"]
