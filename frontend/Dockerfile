# Etap 1: Zależności (deps)
FROM node:18-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm install

# Etap 2: Budowanie (build)
FROM node:18-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN CI=false npm run build

# Etap 3: Produkcja (production)
FROM nginx:alpine AS production

# Kopiowanie konfiguracji i zbudowanej aplikacji
COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/build /usr/share/nginx/html

# Zmiana uprawnień dla wbudowanego użytkownika 'nginx'
RUN chown -R nginx:nginx /usr/share/nginx/html /etc/nginx/conf.d \
    && chown -R nginx:nginx /var/cache/nginx /var/log/nginx

# Przełączenie na użytkownika non-root
USER nginx

EXPOSE 8080

# Healthcheck odpytujący serwer Nginx na porcie 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/ || exit 1

CMD ["nginx", "-g", "daemon off;"]