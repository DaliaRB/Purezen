# Collection Postman PureZen

Tests de bout en bout de l'API, sur la vraie base (MySQL + MongoDB).

## Les fichiers

| Fichier | Rôle |
|---|---|
| `PureZen.postman_collection.json` | les 63 requêtes et 107 vérifications, rangées en 6 dossiers |
| `PureZen.postman_environment.json` | l'environnement « PureZen local » : adresse de l'API, email et mot de passe admin |

## Les 6 dossiers

1. **Catalogue (public)** : santé de l'API, pièces, meubles, filtres, recherche, tri, pagination (`X-Total-Count`), meilleures ventes, matériaux et pays, injection SQL et tri inconnu refusés.
2. **Compte client** : inscription (RGPD, mot de passe fort, message neutre si l'email existe), commande refusée tant que l'adresse n'est pas confirmée (403), e-mail de confirmation lu dans Mailpit, adresse confirmée, connexion.
3. **Commandes** : panier vide, meuble inconnu, stock insuffisant, mes commandes, commande d'un autre client refusée, route admin refusée (403).
4. **Mon profil et suppression du compte (RGPD)** : lire et corriger ses informations (l'e-mail et le rôle envoyés sont ignorés), puis supprimer le compte de test : la base reste propre.
5. **Administration** : connexion admin, tableau de bord, meubles (ajout, modification, suppression), meuble déjà commandé protégé (409), photos, commandes, comptes, journal d'audit MongoDB.
6. **Sécurité** : faux webhook Stripe refusé, jeton falsifié refusé.

## Lancer la collection

1. Démarrer le site avec Docker (`docker compose up -d`) : l'API répond sur `http://localhost:3000/api/v1` (ou `npm run dev` dans `backend` : port 8800). Mailpit doit tourner (http://localhost:8025) : la collection y lit l'e-mail de confirmation.
2. Dans Postman : **Import** des deux fichiers.
3. En haut à droite, choisir l'environnement **PureZen local**, et mettre `baseUrl` à `http://localhost:3000/api/v1` si le site tourne dans Docker.
4. Dans cet environnement, remplir `adminPassword` (colonne *Current value*). Ce mot de passe ne doit jamais être commité : sans lui, le dossier 5 est ignoré.
5. Clic droit sur la collection, puis **Run collection**.

En ligne de commande :

```bash
npx newman run tests/postman/PureZen.postman_collection.json -e tests/postman/PureZen.postman_environment.json --env-var baseUrl=http://localhost:3000/api/v1 --env-var adminPassword=…
```

## À savoir

L'API limite les essais pour se protéger de la force brute : 5 inscriptions par heure et 5 connexions par 15 minutes. Si la collection (ou les tests Playwright, qui créent aussi des comptes) est lancée plusieurs fois de suite, des réponses 429 apparaissent : il suffit de redémarrer l'API (`docker compose restart backend`), car les compteurs sont gardés en mémoire.
