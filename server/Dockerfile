# Stage 1: Build TypeScript (build context: monorepo root)
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
COPY server/package.json ./server/
COPY client/package.json ./client/
RUN npm ci

COPY server/tsconfig.json ./server/
COPY server/src ./server/src
RUN npm --prefix server run build

# Stage 2: Production Runner (non-root)
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY server/package.json ./server/
COPY client/package.json ./client/
RUN npm ci --omit=dev --workspace=server

COPY --from=builder /app/server/dist ./server/dist
RUN chown -R node:node /app
USER node

EXPOSE 5000
CMD ["node", "server/dist/server.js"]
