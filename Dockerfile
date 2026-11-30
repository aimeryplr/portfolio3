# syntax=docker/dockerfile:1

# Image for self-hosting. Netlify ignores this file and keeps building with its
# own adapter: SELF_HOST is set here and nowhere else.
#
# The built server bundles every dependency (resend included, see
# astro.config.mjs), so the runtime stage carries no node_modules at all:
# the image is a Node runtime plus dist/, and nothing else.

# Debian slim to build: sharp ships prebuilt glibc binaries for image
# optimisation, and the musl path has historically needed a source build.
FROM node:22-slim AS build
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN npm install -g pnpm@12.23.0
WORKDIR /app
# pnpm-workspace.yaml carries onlyBuiltDependencies: without it pnpm >= 11 stops
# on the sharp and esbuild install scripts.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ENV SELF_HOST=1
RUN pnpm build

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=4321
WORKDIR /app
COPY --from=build --chown=node:node /app/dist ./dist
USER node
EXPOSE 4321
CMD ["node", "dist/server/entry.mjs"]
