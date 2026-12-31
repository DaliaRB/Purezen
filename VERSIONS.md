# Suivi des versions

Une ligne par changement demandé. Chaque version a une étiquette Git : on peut toujours y revenir.

| Version | Date | Demande | Ce qui a changé | État |
|---|---|---|---|---|
| v1.2 | 2026-12-31 | Protéger le site contre les robots malveillants | Petit calcul avant les gestes sensibles, champ invisible, blocage d'une heure, liens refusés dans les noms ; 107 tests réussis | À valider, branche feature/protection-robots, pas envoyée |
| v1.1.1 | 2026-12-29 | Sécurité à jour | axios 1.23.0, qui corrige une faille élevée ; 96 tests réussis | À valider |
| v1.1 | 2026-12-22 | Préparer la démo | Protections renforcées, version démo prête à mettre en ligne | Demande de fusion ouverte |
| v1.0 | 2026-11-20 | Version de départ | Boutique complète de fin de formation | Branche principale |

Revoir une ancienne version sans rien casser : `git switch --detach v1.0`, puis `git switch -` pour revenir.

Annuler un changement déjà publié : `git revert`, qui garde l'historique.
