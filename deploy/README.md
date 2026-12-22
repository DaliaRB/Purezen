# Mettre Pure Zen en ligne, version démo

Rien n'est vendu : le paiement reste en mode test et un bandeau prévient les visiteurs.
Seul Caddy (HTTPS) est ouvert sur internet. Les bases, l'API et les secrets restent sur le serveur.

## Ce qu'il faut prendre

1. **Un serveur (VPS)** avec Ubuntu, 2 Go de mémoire minimum, 4 Go conseillés.
2. **Un nom de domaine**, avec un enregistrement DNS `A` vers l'adresse IP du serveur.
3. **Un service d'e-mails** avec SMTP, par exemple Brevo. Y valider le domaine (SPF, DKIM), sinon les e-mails vont dans les spams.
4. **Stripe**, en mode test : créer un webhook vers `https://mon-domaine/api/v1/webhooks/stripe`
   avec `checkout.session.completed` et `checkout.session.expired`, puis copier son secret `whsec_…`.

## Préparer le serveur

- Se connecter avec une clé SSH, puis désactiver la connexion SSH par mot de passe.
- Ouvrir seulement les ports 22, 80 et 443 dans le pare-feu **de l'hébergeur** (Docker contourne `ufw`).
- Activer les mises à jour automatiques (`unattended-upgrades`).
- Installer Docker : https://docs.docker.com/engine/install/ubuntu/

## Installer

```bash
cd deploy
./installer.sh      # la première fois, crée deploy/.env
nano .env           # remplir la partie « À remplir »
./installer.sh      # démarre tout et demande l'e-mail et le mot de passe de l'admin
```

Le script crée les autres mots de passe au hasard, refuse une clé Stripe réelle et s'arrête si un compte de test est dans la base.
Garder une copie de `deploy/.env` dans un gestionnaire de mots de passe.

**Mettre à jour** : `git pull`, puis `./installer.sh`. Les données sont gardées.

## Sauvegardes

```bash
./sauvegarde.sh     # base et photos dans backups/demo, 14 jours gardés
./restaurer.sh ../backups/demo/purezen-….sql.gz
```

Tous les jours à 3 h, avec `crontab -e` :

```
0 3 * * * /chemin/vers/purezen/deploy/sauvegarde.sh >> $HOME/purezen-sauvegarde.log 2>&1
```

Ces fichiers sont sur le même serveur : en copier régulièrement ailleurs.

## Vérifier après l'installation

- `https://mon-domaine` s'ouvre avec le cadenas et le bandeau de démonstration.
- Inscription, e-mail reçu, adresse confirmée.
- Commande avec la carte `4242 4242 4242 4242` : elle passe à « payée ».
- L'admin peut se connecter. Les mentions légales affichent le bon hébergeur.

## Essayer sur mon Mac

Dans `deploy/.env` : `DOMAIN=demo.localhost`, `SITE_URL=https://demo.localhost:8443`, `HTTP_BIND=127.0.0.1:8088`,
`HTTPS_BIND=127.0.0.1:8443`, `SMTP_HOST=mailpit`, `SMTP_PORT=1025` et
`COMPOSE_FILE=docker-compose.yml:docker-compose.essai.yml`. Les e-mails sont sur http://localhost:8026.
Le navigateur affiche un avertissement : le certificat est local.
Tout effacer après l'essai : `docker compose down -v` (seulement la démo, jamais dans le dossier principal).

---

**In English.** `deploy/` holds the production stack for the online demo: Caddy (automatic HTTPS), Nginx, the API and private databases. Fill `deploy/.env`, run `./installer.sh`, schedule `./sauvegarde.sh`.
