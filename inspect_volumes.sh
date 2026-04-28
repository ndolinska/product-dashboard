#!/bin/bash

echo "=== RAPORT WOLUMINÓW APLIKACJI ==="

# Pobieramy nazwy woluminów z systemu
VOLUMES=$(docker volume ls -q)

if [ -z "$VOLUMES" ]; then
  echo "Brak zdefiniowanych nazwanych woluminów w Dockerze."
  exit 0
fi

for VOL in $VOLUMES; do
  # Lokalizacja na dysku twardym hosta/w maszynie wirtualnej Dockera
  LOCATION=$(docker volume inspect $VOL --format '{{.Mountpoint}}')
  
  # Pobranie kontenerów, które podmontowały dany wolumin
  CONTAINERS=$(docker ps -a --filter volume=$VOL --format '{{.Names}}' | paste -sd ", ")
  
  # Obliczenie rzeczywistej wagi danych
  SIZE=$(docker run --rm -v $VOL:/data alpine du -sh /data 2>/dev/null | cut -f1)

  if [ -z "$CONTAINERS" ]; then
      CONTAINERS="Nieużywany (można bezpiecznie usunąć)"
  fi

  echo "-----------------------------------"
  echo "📦 Wolumin:      $VOL"
  echo "📂 Lokalizacja:  $LOCATION"
  echo "⚖️  Rozmiar:      $SIZE"
  echo "🔗 Kontenery:    $CONTAINERS"
done
echo "-----------------------------------"