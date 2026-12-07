# Stage 1: Install dependencies
FROM node:24-alpine AS deps
WORKDIR /app

RUN corepack enable
ENV PNPM_HOME=/pnpm
ENV PATH="$PNPM_HOME:$PATH"

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY docker/prisma-cli/package.json ./docker/prisma-cli/
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @project-catalog/prisma-cli deploy --legacy --prod /prisma-cli

COPY prisma ./prisma/
RUN pnpm exec prisma generate

# Stage 2: Build application
FROM node:24-alpine AS builder
WORKDIR /app

RUN corepack enable
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN pnpm run build

# Stage 3: Production runner
FROM node:24-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Use the same locked and audited Prisma CLI dependencies for migrations.
COPY --from=deps /prisma-cli /prisma-cli
ENV PATH="/prisma-cli/node_modules/.bin:$PATH"

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/config ./config

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["sh", "-c", "prisma migrate deploy && node server.js"]
