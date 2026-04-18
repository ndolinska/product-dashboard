# Etap 1: Budowanie aplikacji React
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Etap 2: Serwowanie przez Nginx
FROM nginx:alpine
# Kopiowanie przygotowanej konfiguracji
COPY nginx.conf /etc/nginx/nginx.conf
# Kopiowanie zbudowanych plików statycznych
COPY --from=builder /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]