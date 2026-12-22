-- Lancé une seule fois, juste après seed.sql, seulement pour la version en ligne.
-- Retire l'admin et la cliente de test. La commande d'exemple reste, sans propriétaire et sans adresse,
-- pour que « Nos meilleures ventes » ne soit pas vide. Le vrai admin est créé par installer.sh
USE purezen;
DELETE FROM users;
UPDATE orders SET shipping_address = 'Commande d’exemple';
