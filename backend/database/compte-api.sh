#!/bin/sh
# ===== À DIRE À L'ORAL =====
# Lancé une seule fois, au tout premier démarrage de MySQL (base vide).
# Il crée le compte purezen_api utilisé par mon API, avec le moindre privilège :
# lire, ajouter, modifier, supprimer des lignes dans la base purezen. Rien d'autre
# (pas de DROP, pas de CREATE TABLE, pas de gestion des comptes).
# Le mot de passe vient de la variable MYSQL_API_PASSWORD du .env : il n'est jamais écrit dans Git.
#
# In English: Creates the least-privilege MySQL account used by the API, on first start only.
# =====
if [ -z "$MYSQL_API_PASSWORD" ]; then
  echo "MYSQL_API_PASSWORD absent du .env : compte purezen_api non créé"
  exit 0
fi

mysql -uroot -p"$MYSQL_ROOT_PASSWORD" <<SQL
CREATE USER IF NOT EXISTS 'purezen_api'@'%' IDENTIFIED BY '${MYSQL_API_PASSWORD}';
GRANT SELECT, INSERT, UPDATE, DELETE ON ${MYSQL_DATABASE}.* TO 'purezen_api'@'%';
SQL
echo "compte purezen_api créé"
