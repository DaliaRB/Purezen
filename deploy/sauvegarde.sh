#!/usr/bin/env bash
# Sauvegarde la base MySQL et les photos envoyées par l'admin. Garde 14 jours.
# In English. Backs up MySQL and uploaded photos, keeps 14 days.
set -euo pipefail
cd "$(dirname "$0")"
umask 077
mkdir -p ../backups/demo
base="../backups/demo/purezen-$(date +%Y-%m-%d-%H%M%S)"
trap 'rm -f "$base".*.tmp' EXIT         # une sauvegarde ratée ne laisse pas de fichier incomplet
docker compose exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysqldump -uroot --single-transaction --no-tablespaces purezen' | gzip > "$base.sql.gz.tmp"
docker compose exec -T backend tar czf - -C /app/uploads . > "$base.photos.tgz.tmp"
mv "$base.sql.gz.tmp" "$base.sql.gz"
mv "$base.photos.tgz.tmp" "$base.photos.tgz"
find ../backups/demo -name 'purezen-*' -type f -mtime +14 -delete
echo "Sauvegarde faite : $base"
