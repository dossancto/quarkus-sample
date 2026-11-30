FROM node:26-alpine AS builder
WORKDIR /app

ARG PUBLIC_CLARITY_TOKEN

ENV PUBLIC_CLARITY_TOKEN=${PUBLIC_CLARITY_TOKEN}

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

# Explicitly install corepack since it is no longer bundled in Node.js 26+ images
RUN npm install -g corepack
RUN corepack enable

COPY package.json pnpm-lock.yaml ./
RUN corepack pnpm install --frozen-lockfile

COPY . .
RUN printenv > .env
RUN corepack pnpm run build
RUN test -d node_modules/valibot

FROM node:26-alpine AS runner
WORKDIR /app

COPY --from=builder /app/build ./build
COPY --from=builder /app/node_modules ./node_modules
COPY package.json .

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

CMD ["node", "build"]
