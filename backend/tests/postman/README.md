# Collection Postman PureZen

Tests de bout en bout de l'API, sur la vraie base (MySQL + MongoDB).

## Les fichiers

| Fichier | Rôle |
|---|---|
| `PureZen.postman_collection.json` | les 42 requêtes et 66 vérifications, rangées en 6 dossiers |
| `PureZen.postman_environment.json` | l'environnement « PureZen local » : adresse de l'API, email et mot de passe admin |

## Les 6 dossiers

1. **Catalogue (public)** : pièces, meubles, filtres, recherche, tri, injection SQL et tri inconnu refusés.
2. **Compte client** : inscription (RGPD, mot de passe fort, message neutre si l'email existe), `/auth/me`, connexion.
3. **Commandes** : panier vide, meuble inconnu, stock insuffisant, mes commandes, commande d'un autre client refusée, route admin refusée (403).
4. **Supprimer mon compte (RGPD)** : le compte de test est supprimé, la base reste propre.
5. **Administration** : connexion admin, meubles (ajout, modification, suppression), meuble déjà commandé protégé (409), comptes, journal d'audit MongoDB.
6. **Sécurité** : faux webhook Stripe refusé, jeton falsifié refusé.

## Lancer la collection

1. Démarrer l'API : `npm run dev` dans `backend`.
2. Dans Postman : **Import** des deux fichiers.
3. En haut à droite, choisir l'environnement **PureZen local**.
4. Dans cet environnement, remplir `adminPassword` (colonne *Current value*). Ce mot de passe ne doit jamais être commité : sans lui, le dossier 5 est ignoré.
5. Clic droit sur la collection, puis **Run collection**.

En ligne de commande :

```bash
npx newman run tests/postman/PureZen.postman_collection.json -e tests/postman/PureZen.postman_environment.json --env-var adminPassword=…
```

## À savoir

L'API limite les essais pour se protéger de la force brute : 5 inscriptions par heure et 5 connexions par 15 minutes. Si la collection est lancée plusieurs fois de suite, des réponses 429 apparaissent : il suffit de redémarrer l'API, car les compteurs sont gardés en mémoire.
