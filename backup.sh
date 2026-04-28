#!/bin/bash

VOLUME_NAME="pgdata"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="backup_${VOLUME_NAME}_${TIMESTAMP}.tar.gz"

echo "Tworzenie kopii zapasowej woluminu ${VOLUME_NAME}..."

docker run --rm \
  -v ${VOLUME_NAME}:/data \
  -v "$(pwd):/backup" \
  alpine tar -czf /backup/${BACKUP_FILE} -C /data .

echo "Sukces! Kopia zapasowa zapisana jako: ${BACKUP_FILE}"