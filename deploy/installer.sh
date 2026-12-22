#!/usr/bin/env bash
# Installe ou met à jour la démo en ligne. On peut le relancer sans perdre les données.
# 1. crée les mots de passe, 2. vérifie les réglages, 3. démarre les bases, 4. démarre le site, 5. crée l'admin
#
# In English. Installs or updates the online demo. Safe to run again.
set -euo pipefail
cd "$(dirname "$0")"
umask 077                               # les fichiers créés ne sont lisibles que par moi

lire() { sed -n "s/^$1=//p" .env | tail -1 | sed -e "s/^'\(.*\)'\$/\1/" -e 's/^"\(.*\)"$/\1/'; }
ecrire() { grep -v "^$1=" .env > .env.tmp || true; printf '%s=%s\n' "$1" "$2" >> .env.tmp; mv .env.tmp .env; }
stop() { echo "ARRÊT : $1" >&2; exit 1; }

docker compose version >/dev/null 2>&1 || stop "Docker n'est pas installé ou pas démarré."

if [ ! -f .env ]; then
  cp .env.example .env
  echo "J'ai créé deploy/.env. Remplis la partie « À remplir », puis relance ./installer.sh"
  exit 0
fi
chmod 600 .env

# 1. un mot de passe au hasard pour chaque secret encore vide
for nom in MYSQL_ROOT_PASSWORD MYSQL_API_PASSWORD MONGO_ADMIN_PASSWORD MONGO_APP_PASSWORD JWT_SECRET; do
  if [ -z "$(lire $nom)" ]; then ecrire "$nom" "$(openssl rand -hex 32)"; fi
done

# 2. les réglages
for nom in DOMAIN SITE_URL PUBLISHER CONTACT_EMAIL HOST_INFO SMTP_HOST MAIL_FROM STRIPE_SECRET_KEY STRIPE_WEBHOOK_SECRET; do
  [ -n "$(lire $nom)" ] || stop "$nom est vide dans deploy/.env"
done
case "$(lire SITE_URL)" in */) stop "SITE_URL ne doit pas finir par /";; https://*) ;; *) stop "SITE_URL doit commencer par https://";; esac
case "$(lire STRIPE_SECRET_KEY)" in sk_test_*) ;; *) stop "la démo accepte seulement une clé Stripe de test, sk_test_…";; esac
case "$(lire STRIPE_WEBHOOK_SECRET)" in whsec_*) ;; *) stop "STRIPE_WEBHOOK_SECRET doit commencer par whsec_";; esac
if [ "$(lire SMTP_HOST)" != mailpit ]; then
  [ -n "$(lire SMTP_USER)" ] && [ -n "$(lire SMTP_PASSWORD)" ] || stop "SMTP_USER et SMTP_PASSWORD sont obligatoires"
fi

# 3. les bases d'abord, puis la clé publique de MySQL pour que l'API reconnaisse le vrai serveur
docker compose up -d --wait mysql mongo </dev/null
ecrire DB_SERVER_PUBLIC_KEY "$(docker compose exec -T mysql cat /var/lib/mysql/public_key.pem </dev/null | openssl base64 -A)"

compter() { docker compose exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot -N purezen' <<< "SELECT COUNT(*) FROM users WHERE $1"; }
[ "$(compter "email IN ('admin@purezen.test','lea@purezen.test')")" = 0 ] || stop "les comptes de test sont encore dans la base."

# 4. l'API et l'admin avant d'ouvrir le site
docker compose build </dev/null
if [ "$(compter "role = 'ADMIN'")" = 0 ]; then
  echo "Création du compte administrateur."
  docker compose run --rm $([ -t 0 ] || echo -T) backend node scripts/creer-admin.js
fi

# 5. tout le site
docker compose up -d --wait
echo "C'est prêt : $(lire SITE_URL)"
