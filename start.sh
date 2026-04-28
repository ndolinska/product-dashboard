#!/bin/bash

export REGISTRY="ndolinska"

echo "Czyszczenie poprzedniego środowiska..."
docker rm -f frontend backend postgres redis 2>/dev/null
docker network rm dashboard-net 2>/dev/null

echo "Tworzenie sieci..."
docker network create dashboard-net

echo "Uruchamianie PostgreSQL (Named Volume)..."
docker run -d --name postgres \
  --network dashboard-net \
  -e POSTGRES_USER=user \
  -e POSTGRES_PASSWORD=pass \
  -e POSTGRES_DB=products \
  -v pgdata:/var/lib/postgresql/data \
  postgres:15-alpine

echo "Uruchamianie Redis (Tmpfs)..."
docker run -d --name redis \
  --network dashboard-net \
  --tmpfs /data \
  redis:7-alpine

# Odczekanie na start bazy
sleep 3

echo "Uruchamianie Backendu..."
docker run -d --name backend \
  --network dashboard-net \
  -e DB_HOST=postgres \
  -e DB_USER=user \
  -e DB_PASSWORD=pass \
  -e DB_NAME=products \
  -e REDIS_URL=redis://redis:6379 \
  -e INSTANCE_ID="Backend-V2" \
  ${REGISTRY}/dashboard-backend:v2

echo "Uruchamianie Frontendu (Bind Mount)..."
# Używamy bind mount, by zmapować lokalny plik nginx.conf
docker run -d --name frontend \
  --network dashboard-net \
  -p 8080:8080 \
  -v $(pwd)/frontend/nginx.conf:/etc/nginx/nginx.conf:ro \
  ${REGISTRY}/dashboard-frontend:v2

echo "Środowisko uruchomione poprawnie!"