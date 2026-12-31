# Pure Zen

Boutique en ligne de mobilier Japandi, réalisée pour le titre professionnel **Développeur Web et Web Mobile (DWWM)**.
Site fictif, paiement Stripe en **mode test** uniquement.

## La pile technique

| Partie | Outils |
|---|---|
| Front | React 19, Vite, React Router, axios |
| API | Node.js 26, Express 5 (architecture route → middleware → contrôleur → service → modèle) |
| Données | MySQL 8.4 (boutique) et MongoDB 8 (journal d'audit) |
| Paiement | Stripe Checkout (mode test) et webhook signé |
| Sécurité | bcrypt, JWT dans un cookie httpOnly SameSite=Strict, Helmet, CORS, limite d'essais, requêtes préparées, protection contre les robots |
| Tests | Jest + Supertest (API), Vitest + React Testing Library (site), collection Postman, CI GitHub Actions |
| Déploiement | Docker et Docker Compose, Nginx |

## Organisation du dépôt

```
backend/              API Express (+ Dockerfile)
  database/           schema.sql, seed.sql, compte-api.sh (lancés au 1er démarrage de MySQL)
  tests/              tests Jest et collection Postman
client/               site React (+ Dockerfile et nginx.conf)
mongo/                création du compte MongoDB de l'API
docker-compose.yml    les 6 services : mysql, adminer, mongo, mailpit, backend, frontend
```

## Lancer le projet avec Docker

Il faut seulement **Docker Desktop**.

1. Copier les modèles de configuration, puis remplacer chaque `change-moi` par un vrai mot de passe :

   ```bash
   cp .env.example .env
   cp backend/.env.example backend/.env
   ```

   - `MYSQL_API_PASSWORD` (dans `.env`) et `DB_PASSWORD` (dans `backend/.env`) doivent être identiques.
   - `MONGO_APP_PASSWORD` sert pour le compte MongoDB de l'API.
   - `JWT_SECRET` : une longue chaîne aléatoire.
   - Les clés Stripe sont des clés **de test** (`sk_test_…`).

2. Construire et démarrer :

   ```bash
   docker compose up -d --build
   ```

3. La première fois, copier la clé publique de MySQL dans `DB_SERVER_PUBLIC_KEY` (`backend/.env`), puis recréer l'API. Elle sert à vérifier que l'API parle au bon serveur :

   ```bash
   docker compose exec -T mysql cat /var/lib/mysql/public_key.pem | base64 | tr -d '\n'
   docker compose up -d --force-recreate backend
   ```

4. Ouvrir le site : **http://localhost:3000**. Adminer, pour voir la base : http://localhost:8080. Mailpit, la boîte de réception des e-mails de confirmation : http://localhost:8025.

5. Vérifier l'état des conteneurs :

   ```bash
   docker compose ps
   ```

   Les conteneurs `mysql`, `mongo`, `backend` affichent `healthy` quand ils répondent.

Pour arrêter : `docker compose stop` (les données sont gardées dans les volumes Docker).

### Comment ça marche

- Le conteneur **frontend** construit le site avec Vite, puis **Nginx** le sert sur le port 3000.
- Nginx transmet les adresses `/api/…` au conteneur **backend**. Le navigateur ne parle qu'à une seule adresse : pas de problème de CORS ni de cookie.
- L'API n'est pas ouverte sur l'ordinateur, seulement dans le réseau Docker.
- L'API tourne avec l'utilisateur `node` (pas root) et se connecte à MySQL avec le compte `purezen_api`, qui peut seulement lire et modifier des lignes.
- Les secrets restent dans les fichiers `.env`, qui ne sont jamais dans Git ni dans les images.

### Confirmation de l'adresse e-mail

À l'inscription, l'API envoie un lien de confirmation (valable 24 h). Tant que l'adresse n'est pas confirmée, le client ne peut pas commander.
En local, les e-mails partent vers **Mailpit** (faux serveur, rien ne sort sur internet) : on les lit sur http://localhost:8025.
Seule l'empreinte SHA-256 du jeton est gardée en base.

Base déjà créée avant le 18/11/2026 : ajouter les colonnes une fois, avec le compte admin MySQL (pas celui de l'API) :

```bash
docker compose exec -T mysql sh -c 'mysql --default-character-set=utf8mb4 -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" purezen' < backend/database/migrations/2026-11-18-confirmation-email.sql
```

### Paiement Stripe en local

Pour que la commande passe à « payée », Stripe doit pouvoir prévenir l'API :

```bash
stripe listen --events checkout.session.completed,checkout.session.expired \
  --forward-to localhost:3000/api/v1/webhooks/stripe
```

Copier le secret `whsec_…` affiché dans `STRIPE_WEBHOOK_SECRET` (`backend/.env`), puis recréer l'API pour qu'elle le lise : `docker compose up -d --force-recreate backend`.
Carte de test : `4242 4242 4242 4242`, date future, n'importe quel code.

## Lancer en développement (sans Docker pour le code)

```bash
docker compose up -d mysql mongo adminer
cd backend && npm install && npm run dev      # API sur http://localhost:8800
cd client && npm install && npm run dev       # site sur http://localhost:5173
```

Tests :

```bash
cd backend && npm test     # API : Jest + Supertest
cd client && npm test      # site : Vitest + React Testing Library
```

Tests de bout en bout (un vrai navigateur sur le vrai site, avec Playwright) : le site doit tourner avec Docker.

```bash
cd e2e && npm install      # une seule fois
npx playwright test        # 5 parcours, sur ordinateur et sur téléphone (10 tests) ; utilise le Google Chrome installé
npx playwright test --headed   # pour regarder le navigateur cliquer
```

Les parcours : accueil → meilleure vente → fiche → panier ; catalogue filtré par l'URL ; page pièce (comme la maquette Figma) ; pages protégées (redirection et 401) ; inscription → e-mail lu dans Mailpit → adresse confirmée → commande possible. Chaque lancement crée 2 comptes de test : l'API accepte 5 inscriptions par heure, `docker compose restart backend` remet le compteur à zéro.

La collection Postman (`backend/tests/postman/`) teste l'API réelle : importer la collection et l'environnement, mettre `baseUrl` à `http://localhost:3000/api/v1` avec Docker, remplir `adminPassword`. Un script de la collection résout le petit calcul contre les robots avant chaque envoi.

**Intégration continue** : à chaque push et à chaque pull request, GitHub Actions (`.github/workflows/ci.yml`) lance ESLint et les tests de l'API et du site, construit le site et les deux images Docker.

## Protection contre les robots

Aucun cookie et aucune société extérieure. Tout est dans `backend/middlewares/robotMiddleware.js`.

- **Un petit calcul** avant l'inscription, la connexion, l'envoi d'un e-mail et la commande. La personne ne voit rien, un robot qui insiste paie de plus en plus. Il demande HTTPS, ou `localhost`.
- **Un champ invisible** dans l'inscription : s'il est rempli, la demande est refusée.
- **Un blocage d'une heure** pour une adresse IP qui cherche des fichiers secrets, noté dans le journal (`BOT_BLOCKED`).
- **300 demandes par minute** au maximum par adresse IP.
- **Textes nettoyés** : caractères invisibles retirés, liens refusés dans le nom et le prénom.

Aucun site n'est sûr à 100 % : garder les mises à jour et les sauvegardes.

## Reste à faire pour une vraie mise en ligne

La version **démo** (HTTPS, vrais e-mails, Stripe en mode test, sans comptes de test) est prête dans [`deploy/`](deploy/README.md). Il reste à prendre un serveur, un nom de domaine et un service d'e-mails.

Pour vendre vraiment, il faudrait en plus des clés Stripe réelles, une entreprise déclarée et de vraies conditions de vente.

---

## English summary

**Pure Zen** is a fictional Japandi furniture e-shop built for the French DWWM web developer certification.

- **Stack:** React 19 + Vite front end, Node.js 26 + Express 5 REST API, MySQL 8.4 for the shop data, MongoDB 8 for the audit log, Stripe Checkout in test mode.
- **Security:** e-mail address confirmation (hashed one-time token, Mailpit locally), bcrypt password hashing, JWT stored in an httpOnly SameSite=Strict cookie, role-based access (CUSTOMER / ADMIN), rate limiting, prepared statements, Helmet and CORS, least-privilege database account.
- **Run it:** copy `.env.example` to `.env` and `backend/.env.example` to `backend/.env`, fill in the passwords, then run `docker compose up -d --build` and open http://localhost:3000.
- **Architecture:** Nginx serves the React build and proxies `/api` to the Express container, so the browser only talks to one origin. The API container runs as a non-root user and is not exposed outside the Docker network.
- **Tests:** Jest + Supertest (`npm test` in `backend`), Vitest + React Testing Library (`npm test` in `client`), Playwright end-to-end tests in a real browser (`npx playwright test` in `e2e`), a Postman collection, and a GitHub Actions CI on every push and pull request.
