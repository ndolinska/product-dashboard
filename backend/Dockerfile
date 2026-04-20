# ETAP 1: Zależności produkcyjne (deps)
FROM node:18-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev

# ETAP 2: Testowanie (test)
FROM deps AS test
# Instalujemy również pakiety deweloperskie (jest, supertest)
RUN npm install
# Kopiujemy kod źródłowy (dzięki .dockerignore pliki lokalne nie nadpiszą niczego złego)
COPY . .
# Uruchamiamy testy. Jeśli ten krok zakończy się błędem (exit code 1), build zostanie przerwany!
RUN npm test

# ETAP 3: Obraz produkcyjny (production)
FROM node:18-alpine AS production
WORKDIR /app

# Deklaracja argumentów (build args)
ARG BUILD_DATE
ARG VERSION
ARG NODE_ENV=production

# Ustawienie etykiet zgodnych ze standardem OCI
LABEL org.opencontainers.image.title="Product Dashboard Backend" \
      org.opencontainers.image.created="${BUILD_DATE}" \
      org.opencontainers.image.version="${VERSION}"

ENV NODE_ENV=${NODE_ENV}

# Pobieramy czyste node_modules produkcyjne z etapu 1 (bez devDependencies!)
COPY --from=deps /app/node_modules ./node_modules
# Zwróć uwagę, że w etapie produkcji kopiujemy tylko konkretny plik źródłowy API, omijając testy
COPY server.js ./

RUN chown -R node:node /app
USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

CMD ["node", "server.js"]