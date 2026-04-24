# ── Stage 1: Builder ──────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

RUN npm install -g pnpm

WORKDIR /app

# Copy manifests first for layer caching
COPY package.json pnpm-workspace.yaml ./
COPY packages/db/package.json ./packages/db/
COPY apps/api/package.json    ./apps/api/

RUN pnpm install --frozen-lockfile

# Copy source
COPY packages/db/ ./packages/db/
COPY apps/api/    ./apps/api/

# Generate Prisma client
RUN pnpm --filter @task-manager/db exec prisma generate

# Compile TypeScript
RUN pnpm --filter @task-manager/api run build

# ── Stage 2: Runner ───────────────────────────────────────────────────────────
FROM node:20-alpine AS runner

RUN npm install -g pnpm

WORKDIR /app

COPY --from=builder /app/package.json          ./
COPY --from=builder /app/pnpm-workspace.yaml   ./
COPY --from=builder /app/packages/db/          ./packages/db/
COPY --from=builder /app/apps/api/dist/        ./apps/api/dist/
COPY --from=builder /app/apps/api/package.json ./apps/api/

RUN pnpm install --frozen-lockfile --prod

EXPOSE 4000

# Run migrations then start server
CMD ["sh", "-c", "pnpm --filter @task-manager/db exec prisma migrate deploy && node apps/api/dist/index.js"]
