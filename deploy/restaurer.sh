#!/usr/bin/env bash
# Remet une sauvegarde de la base. Remplace TOUT le contenu actuel de la base de la démo.
# In English. Restores a MySQL backup, replacing the current demo database.
set -euo pipefail
cd "$(dirname "$0")"
fichier="${1:-}"
[ -f "$fichier" ] || { echo "Usage : ./restaurer.sh ../backups/demo/purezen-….sql.gz" >&2; exit 1; }
gzip -t "$fichier"
read -r -p "Remplacer la base actuelle par $fichier ? Tape OUI : " reponse
[ "$reponse" = OUI ] || { echo "Rien n'a changé."; exit 1; }
./sauvegarde.sh                         # par sécurité, l'état actuel est gardé
gunzip -c "$fichier" | docker compose exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql --default-character-set=utf8mb4 -uroot purezen'
echo "Base restaurée."
