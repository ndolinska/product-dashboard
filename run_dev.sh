#!/bin/bash

export REGISTRY="ndolinska"

echo "Zatrzymywanie obecnego backendu..."
docker rm -f backend 2>/dev/null

echo "Uruchamianie backendu w trybie HOT-RELOAD (Bind Mount)..."
docker run -d --name backend \
  --network dashboard-net \
  -p 3000:3000 \
  -e DB_HOST=postgres \
  -e DB_USER=user \
  -e DB_PASSWORD=pass \
  -e DB_NAME=products \
  -e REDIS_URL=redis://redis:6379 \
  -e INSTANCE_ID="Backend-DEV" \
  -v "$(pwd)/backend:/app" \
  ${REGISTRY}/dashboard-backend:v2 npx --yes nodemon -L server.js

echo "Tryb deweloperski aktywny! Zmień coś w pliku backend/server.js, aby zobaczyć efekt."