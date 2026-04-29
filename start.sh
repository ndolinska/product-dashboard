#!/bin/bash

REGISTRY="ndolinska"

echo "Czyszczenie poprzedniego środowiska..."
docker rm -f frontend backend_1 backend_2 worker postgres redis 2>/dev/null
docker network rm proxy-net app-net db-net 2>/dev/null

echo "1. Tworzenie wyizolowanych sieci z własnymi bramami..."
# Zmienione na pulę 10.20.x.x
docker network create --subnet=10.20.0.0/16 --gateway=10.20.0.1 proxy-net
docker network create --subnet=10.21.0.0/16 --gateway=10.21.0.1 app-net
docker network create --subnet=10.22.0.0/16 --gateway=10.22.0.1 db-net

echo "2. Uruchamianie baz danych (wyizolowane w app-net i db-net)..."
docker run -d --name postgres --network db-net -v pgdata:/var/lib/postgresql/data \
  -e POSTGRES_USER=user -e POSTGRES_PASSWORD=pass -e POSTGRES_DB=products postgres:15-alpine

docker run -d --name redis --network app-net --tmpfs /data redis:7-alpine

echo "3. Uruchamianie dwóch instancji Backendu..."
# Backend 1
docker run -d --name backend_1 --network app-net \
  -e DB_HOST=postgres -e DB_USER=user -e DB_PASSWORD=pass -e DB_NAME=products \
  -e REDIS_URL=redis://redis:6379 -e INSTANCE_ID="Backend-Node-1" ${REGISTRY}/dashboard-backend:v2
docker network connect db-net backend_1
docker network connect --ip 10.20.0.11 proxy-net backend_1

# Backend 2
docker run -d --name backend_2 --network app-net \
  -e DB_HOST=postgres -e DB_USER=user -e DB_PASSWORD=pass -e DB_NAME=products \
  -e REDIS_URL=redis://redis:6379 -e INSTANCE_ID="Backend-Node-2" ${REGISTRY}/dashboard-backend:v2
docker network connect db-net backend_2
docker network connect --ip 10.20.0.12 proxy-net backend_2

echo "4. Uruchamianie Workera (przetwarzanie w tle, statyczny adres MAC)..."
docker run -d --name worker --network app-net --mac-address "02:42:ac:15:00:99" \
  -e DB_HOST=postgres -e DB_USER=user -e DB_PASSWORD=pass -e DB_NAME=products -e REDIS_URL=redis://redis:6379 \
  ${REGISTRY}/dashboard-backend:v2 node -e "setInterval(() => console.log('Worker: przetwarzanie zadania z kolejki...'), 5000)"
docker network connect db-net worker

echo "5. Uruchamianie Frontendu (Nginx, tylko sieć proxy-net)..."
docker run -d --name frontend --network proxy-net -p 8080:8080 \
  -v $(pwd)/frontend/nginx.conf:/etc/nginx/nginx.conf:ro ${REGISTRY}/dashboard-frontend:v2

echo "✅ Środowisko uruchomione i poprawnie podzielone na segmenty!"