# ETAP 1: Builder
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
# Instalujemy wszystko, w tym devDependencies (jeśli istnieją)
RUN npm install
COPY . .

# ETAP 2: Runner
FROM node:18-alpine AS runner
WORKDIR /app
# Kopiujemy wyłącznie produkcyjne node_modules (pomijając np. testy i buildery)
COPY package*.json ./
RUN npm ci --omit=dev
# Dla backendu: COPY server.js ./ | Dla workera: COPY worker.js ./
COPY server.js ./ 

USER node
CMD ["node", "server.js"]