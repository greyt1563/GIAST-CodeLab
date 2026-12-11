# syntax=docker/dockerfile:1
# ---------- Stage 1: build the static site ----------
FROM node:22-alpine AS build
WORKDIR /app
ENV CI=1 PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 NPM_CONFIG_UPDATE_NOTIFIER=false
COPY package.json package-lock.json ./
# Behind a TLS-inspecting proxy, pass its CA without baking it into the image:
#   docker build --secret id=npm_ca,src=/path/to/ca.pem .
RUN --mount=type=secret,id=npm_ca,required=false \
    if [ -f /run/secrets/npm_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/npm_ca; fi; \
    npm ci --no-audit --no-fund
COPY . .
# Optional build settings (see .env.example and docs/DEPLOYMENT.md)
ARG BASE_PATH=/
ARG VITE_SOURCE_URL=
ARG VITE_COLAB_GITHUB_PATH=
ENV BASE_PATH=$BASE_PATH VITE_SOURCE_URL=$VITE_SOURCE_URL VITE_COLAB_GITHUB_PATH=$VITE_COLAB_GITHUB_PATH
# copies scratch-gui, writes the licence inventory, type-checks, builds, and zips the source (AGPL-3.0 s13)
RUN npm run build

# ---------- Stage 2: serve with Nginx ----------
FROM nginx:1.29-alpine
LABEL org.opencontainers.image.title="Giast CodeLab" \
      org.opencontainers.image.licenses="AGPL-3.0-only" \
      org.opencontainers.image.description="Browser-based coding practice for GIAST Logic Bloom and Young Innovators"
RUN rm -f /etc/nginx/conf.d/default.conf
COPY docker/nginx.conf /etc/nginx/conf.d/giast-codelab.conf
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY docker/sandbox-headers.conf /etc/nginx/snippets/sandbox-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
