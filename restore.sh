#!/bin/bash

if [ -z "$1" ]; then
  echo "Użycie: ./restore.sh <plik_backupu.tar.gz>"
  exit 1
fi

BACKUP_FILE=$1
VOLUME_NAME="pgdata"

if [ ! -f "$BACKUP_FILE" ]; then
  echo "Błąd: Plik $BACKUP_FILE nie istnieje w obecnym katalogu."
  exit 1
fi

echo "Zatrzymywanie bazy danych PostgreSQL, aby zwolnić blokady plików..."
docker stop postgres 2>/dev/null

echo "Czyszczenie obecnych danych i przywracanie z ${BACKUP_FILE}..."
docker run --rm \
  -v ${VOLUME_NAME}:/data \
  -v "$(pwd):/backup" \
  alpine sh -c "rm -rf /data/* && tar -xzf /backup/${BACKUP_FILE} -C /data"

echo "Uruchamianie bazy danych..."
docker start postgres 2>/dev/null

echo "Czekam na uruchomienie silnika bazy danych..."
sleep 3

echo "Weryfikacja dostępności bazy..."
# Używamy natywnego narzędzia pg_isready wewnątrz kontenera
if docker exec postgres pg_isready -U user; then
  echo "Sukces! Dane przywrócone, a baza jest gotowa do przyjmowania połączeń."
else
  echo "Błąd: Baza danych nie odpowiada. Sprawdź logi kontenera (docker logs postgres)."
  exit 1
fi