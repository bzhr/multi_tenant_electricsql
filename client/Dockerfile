# Multi-stage Dockerfile for Vite React client

FROM node:20-alpine AS base
WORKDIR /app

# Dev target (HMR)
FROM base AS dev
ENV NODE_ENV=development
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* ./
RUN if [ -f pnpm-lock.yaml ]; then npm i -g pnpm@9 && pnpm i; \
    elif [ -f yarn.lock ]; then yarn install; \
    elif [ -f package-lock.json ]; then npm ci; \
    else npm i; fi
COPY . .
EXPOSE 5173
CMD ["sh", "-lc", "if [ -f pnpm-lock.yaml ]; then npm i -g pnpm@9 && pnpm i && pnpm dev -- --host 0.0.0.0; elif [ -f yarn.lock ]; then yarn install && yarn dev --host 0.0.0.0; else npm i && npm run dev -- --host 0.0.0.0; fi"]

# Build for production
FROM base AS build
ENV NODE_ENV=production
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* ./
RUN if [ -f pnpm-lock.yaml ]; then npm i -g pnpm@9 && pnpm i --frozen-lockfile; \
    elif [ -f yarn.lock ]; then yarn install --frozen-lockfile; \
    elif [ -f package-lock.json ]; then npm ci; \
    else npm i; fi
COPY . .
RUN npm run build || (pnpm -v >/dev/null 2>&1 && pnpm build) || (yarn -v >/dev/null 2>&1 && yarn build)

# Static server (nginx)
FROM nginx:1.27-alpine AS prod
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
