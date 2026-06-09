# syntax=docker/dockerfile:1.7

# --- Stage 1: build the SPA ---
FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
# Husky's `prepare` script needs git/hooks that don't exist in the image; skip it.
# `--legacy-peer-deps` mirrors the resolver mode this project's lockfile was
# produced with — some lint deps have overly strict peer ranges.
RUN npm ci --ignore-scripts --legacy-peer-deps

COPY tsconfig*.json vite.config.ts index.html eslint.config.js ./
COPY public ./public
COPY src ./src

RUN npm run build

# --- Stage 2: nginx serves the SPA and reverse-proxies the backend ---
FROM nginx:1.27-alpine
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/app.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
