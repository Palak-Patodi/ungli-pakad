
FROM node:22-bookworm-slim

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/mobile/package.json ./apps/mobile/package.json

RUN pnpm install --frozen-lockfile

COPY apps/mobile ./apps/mobile

EXPOSE 8081

ENV EXPO_NO_TELEMETRY=1

CMD ["pnpm", "--filter", "@ungli-pakad/mobile", "exec", "expo", "start", "--web", "--host", "lan", "--port", "8081"]