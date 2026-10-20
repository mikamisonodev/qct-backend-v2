FROM node:24-alpine AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

FROM base AS builder

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .swcrc ./
RUN npm pkg delete scripts.prepare 

RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm ci
COPY . .
RUN pnpm run build
RUN pnpm prune --prod --ignore-scripts

FROM base AS runner

WORKDIR /app

RUN addgroup --system --gid 1001 pnpm
RUN adduser --system --uid 1001 nestjs

COPY --from=builder /app/drizzle ./drizzle
COPY --from=builder /app/package.json ./package.json
COPY --from=builder --chown=nestjs:pnpm /app/dist ./dist
COPY --from=builder --chown=nestjs:pnpm /app/node_modules ./node_modules

USER nestjs

ENV NODE_ENV="production"
ENV PORT="5500"

EXPOSE 5500

CMD ["node", "dist/main.js"]
