# ETAP 1: Zależności produkcyjne
FROM node:18-alpine AS deps
WORKDIR /app
COPY package*.json ./
# Ignorujemy błędy braku lockfile, jeśli nie wygenerowano go lokalnie
RUN npm ci --omit=dev || npm install --omit=dev

# ETAP 2: Obraz produkcyjny
FROM node:18-alpine AS production
WORKDIR /app

# Argumenty budowania dla metadanych OCI
ARG BUILD_DATE
ARG VERSION=v2
ARG NODE_ENV=production

LABEL org.opencontainers.image.title="Product Dashboard Backend" \
      org.opencontainers.image.created="${BUILD_DATE}" \
      org.opencontainers.image.version="${VERSION}"

ENV NODE_ENV=${NODE_ENV}

# Skopiowanie produkcyjnych zależności i kodu
COPY --from=deps /app/node_modules ./node_modules
COPY server.js ./

# Ustawienia bezpieczeństwa (non-root)
RUN chown -R node:node /app
USER node
EXPOSE 3000

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

CMD ["node", "server.js"]