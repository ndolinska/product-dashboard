# Etap 1: Instalacja zależności produkcyjnych (deps)
FROM node:18-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# Etap 2: Obraz produkcyjny (production)
FROM node:18-alpine AS production
WORKDIR /app

# Ustawienie zmiennej środowiskowej
ENV NODE_ENV=production

# Skopiowanie tylko produkcyjnych zależności i kodu
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Nadanie uprawnień i zmiana na użytkownika non-root (wbudowany 'node')
RUN chown -R node:node /app
USER node

EXPOSE 3000

# Healthcheck korzystający z wbudowanego wget w systemie Alpine
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

CMD ["node", "server.js"]