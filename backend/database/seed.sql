SET NAMES utf8mb4;
USE purezen;


-- Pour relancer le seed sans doublons, delte enfants puis parents
DELETE FROM newsletter_subscribers;
DELETE FROM order_items;
DELETE FROM orders;
DELETE FROM users;
DELETE FROM products;
DELETE FROM categories;

-- Ordre : parents d'abord (categories), enfants ensuite (products)
-- 15 pièces rangées en 5 univers (category_id = 1 à 15 dans cet ordre)

INSERT INTO categories(name, universe, display_order) VALUES
    ('Entrée','INDOOR', 1), -- 1

    ('Salon','INDOOR', 2), -- 2

    ('Salle à manger','INDOOR', 3), -- 3

    ('Chambre','INDOOR', 4), -- 4

    ('Salle de bain','INDOOR', 5), -- 5

    ('Chambre bébé', 'KIDS', 1),  -- 6

    ('Chambre enfant','KIDS',  2),  -- 7

    ('Chambre ado','KIDS', 3),  -- 8

    ('Balcon et terrasse','OUTDOOR', 1),  -- 9

    ('Jardin', 'OUTDOOR', 2),  -- 10

    ('Plantes d’intérieur', 'PLANTS', 1),  -- 11

    ('Plantes d’extérieur', 'PLANTS',2),  -- 12

    ('Mobilier pour animaux','PETS', 1),  -- 13

    ('Jouets pour animaux','PETS', 2),  -- 14

    ('Plantes sans danger','PETS', 3);  -- 15

    -- ajout des 24 meubles (dont 3 plantes sans danger pour les animaux)

INSERT INTO products
(name, description, price, stock, dimensions, material, country_of_origin,
 image_url, image_alt, pet_safe, category_id)
VALUES
    ('Chaise Hinoki', 'Chaise à accoudoirs en frêne teinté foncé, assise et dossier cannés, assemblage tenon-mortaise.',
     289.00, 5, '45 × 52 × 80 cm', 'Frêne', 'Japon',
     '/images/products/chaise-hinoki.jpg', 'Chaise à accoudoirs en bois foncé, assise et dossier cannés, sur un tapis en fibres naturelles', FALSE, 3),

    ('Table basse Kumo', 'Table basse ronde en chêne, plateau en marbre veiné.',
     540.00, 4, 'Ø 45 × 45 cm', 'Chêne', 'Japon',
     '/images/products/table-basse-kumo.jpg', 'Petite table ronde en chêne foncé avec une tasse posée dessus', FALSE, 2),

    ('Lampe Tōrō', 'Lampe à poser, abat-jour en papier washi sur pied en bois.',
     165.00, 8, '30 × 30 × 45 cm', 'Papier washi', 'Japon',
     '/images/products/lampe-toro.jpg', 'Lampe boule en papier washi qui diffuse une lumière douce', FALSE, 2),

    ('Banc Engawa', 'Banc d’entrée bas en chêne, pour s’asseoir et poser ses chaussures.',
     420.00, 3, '120 × 35 × 45 cm', 'Chêne', 'Japon',
     '/images/products/banc-engawa.jpg', 'Banc bas en chêne devant un mur blanc, coussins de sol en paille', FALSE, 1),

    ('Étagère Tana', 'Étagère murale à deux plateaux en frêne.',
     390.00, 6, '80 × 25 × 90 cm', 'Frêne', 'France',
     '/images/products/etagere-tana.jpg', 'Étagère murale en frêne avec livres et vase', FALSE, 2),

    ('Tabouret Isu', 'Tabouret haut en frêne, repose-pieds intégré.',
     149.00, 0, '35 × 35 × 75 cm', 'Frêne', 'Danemark',
     '/images/products/tabouret-isu.jpg', 'Tabouret haut en bois devant un rideau éclairé par le soleil', FALSE, 3),

    ('Chevet Yoru', 'Table de chevet en noyer avec un tiroir.',
     260.00, 7, '45 × 40 × 55 cm', 'Noyer', 'Danemark',
     '/images/products/chevet-yoru.jpg', 'Table de chevet en noyer à côté d’un lit blanc', FALSE, 4),

    ('Suspension Kaze', 'Suspension en papier washi, lumière tamisée.',
     210.00, 5, 'Ø 40 × 35 cm', 'Papier washi', 'Japon',
     '/images/products/suspension-kaze.jpg', 'Suspension claire au-dessus d’un mur bleu-gris', FALSE, 4),

    ('Table Shokudō', 'Table de salle à manger en noyer massif, pour 6 personnes.',
     980.00, 2, '180 × 90 × 75 cm', 'Noyer', 'Japon',
     '/images/products/table-shokudo.jpg', 'Grande table en noyer avec chaises blanches', FALSE, 3),

    ('Meuble à chaussures Geta', 'Meuble à casiers en chêne pour ranger les chaussures.',
     590.00, 4, '100 × 35 × 110 cm', 'Chêne', 'Danemark',
     '/images/products/meuble-chaussures-geta.jpg', 'Meuble à casiers sombre dans une entrée japonaise', FALSE, 1),

    ('Miroir Tsuki', 'Miroir rond, cadre en chêne clair.',
     220.00, 9, 'Ø 70 cm', 'Chêne', 'France',
     '/images/products/miroir-tsuki.jpg', 'Miroir rond en chêne au-dessus d’un banc d’entrée', FALSE, 1),

    ('Console Genkan', 'Console d’entrée fine en noyer.',
     640.00, 3, '110 × 30 × 80 cm', 'Noyer', 'Japon',
     '/images/products/console-genkan.jpg', 'Console en noyer avec plantes et livres', FALSE, 1),

    ('Canapé Yasumi', 'Canapé trois places, housse en lin lavé.',
     2450.00, 2, '210 × 90 × 80 cm', 'Lin', 'France',
     '/images/products/canape-yasumi.jpg', 'Canapé beige en lin près d’une fenêtre', FALSE, 2),

    ('Meuble TV Hikui', 'Meuble TV bas en noyer, deux grands tiroirs en bois clair.',
     890.00, 3, '160 × 40 × 50 cm', 'Noyer', 'France',
     '/images/products/meuble-tv-hikui-bois.jpg', 'Meuble TV bas en bois foncé avec deux tiroirs en bois clair, une plante posée dessus', FALSE, 2),

    ('Table d’appoint Ishi', 'Petite table d’appoint en pierre travertin.',
     290.00, 5, 'Ø 40 × 50 cm', 'Pierre', 'Portugal',
     '/images/products/table-appoint-ishi.jpg', 'Table d’appoint en pierre claire dans un salon lumineux', FALSE, 2),

    ('Coussin de sol Zabuton', 'Coussin de sol carré en lin, rembourrage coton.',
     75.00, 15, '60 × 60 × 8 cm', 'Lin', 'Japon',
     '/images/products/coussin-zabuton.jpg', 'Coussin de sol bleu posé sur un tatami', FALSE, 2),

    ('Lit bébé Mori', 'Lit bébé en hêtre, sommier réglable sur deux hauteurs.',
     450.00, 4, '126 × 66 × 90 cm', 'Hêtre', 'Danemark',
     '/images/products/lit-bebe-mori-hetre.jpg', 'Lit bébé à barreaux en bois clair, près d’un voilage blanc', FALSE, 6),

    ('Fauteuil de balcon Niwa', 'Fauteuil d’extérieur en teck et toile rayée, résistant à la pluie.',
     320.00, 6, '65 × 70 × 75 cm', 'Teck', 'Portugal',
     '/images/products/fauteuil-niwa-teck.jpg', 'Fauteuil d’extérieur en bois et toile rayée sur une terrasse', FALSE, 9),

    ('Calathea en pot', 'Plante d’intérieur sans danger pour les chats et les chiens, pot en céramique.',
     45.00, 12, 'Hauteur 60 cm', 'Plantes', 'Portugal',
     '/images/products/calathea-pot-blanc.jpg', 'Calathea aux feuilles rayées dans un pot blanc, sur un tabouret en bois', TRUE, 15),

    ('Panier Neko', 'Panier pour chat ou petit chien en rotin, coussin en lin lavable.',
     95.00, 10, 'Ø 50 × 20 cm', 'Rotin', 'Portugal',
     '/images/products/panier-neko-rotin.jpg', 'Chat installé dans un panier rond en rotin, dans un salon clair', FALSE, 13),

    ('Fougère Shida', 'Fougère nid d’oiseau (Asplenium), non toxique pour les chats et les chiens, pot en céramique.',
     39.00, 10, 'Hauteur 50 cm', 'Plantes', 'Portugal',
     '/images/products/fougere-shida-nid-oiseau.jpg', 'Fougère nid d’oiseau dans un pot en céramique beige', TRUE, 11),

    ('Plante araignée Orizuru', 'Chlorophytum facile à vivre, non toxique pour les chats et les chiens, pot en céramique.',
     25.00, 15, 'Hauteur 35 cm', 'Plantes', 'France',
     '/images/products/plante-araignee-orizuru.jpg', 'Plante araignée posée sur une petite table, devant un mur blanc', TRUE, 11),

    ('Palmier Yashi', 'Palmier d’appartement de type Areca, non toxique pour les chats et les chiens, pot blanc.',
     69.00, 8, 'Hauteur 90 cm', 'Plantes', 'Portugal',
     '/images/products/palmier-yashi-pot-blanc.jpg', 'Palmier d’appartement dans un pot blanc, près d’un canapé', TRUE, 11),

    ('Paravent Take', 'Paravent pliant à cadre en bambou, trois panneaux peints de fleurs et d’oiseaux. Il sépare un coin de la pièce sans le fermer et laisse passer la lumière.',
     349.00, 3, '150 × 2 × 170 cm', 'Bambou', 'Vietnam',
     '/images/products/paravent-take-bambou.jpg', 'Paravent en bambou à trois panneaux peints de fleurs et d’oiseaux, près d’une fenêtre', FALSE, 4);

-- photos des 8 derniers articles et du Meuble TV Hikui : Unsplash (licence Unsplash), auteurs cités dans les mentions légales





-- 2 comptes de test : 1 administrateur, 1 client
-- comptes de test déjà confirmés (email_verified = TRUE)
INSERT INTO users (last_name, first_name, email, password_hash, role, address, phone, email_verified) VALUES
                                                                                          ('Admin', 'PureZen', 'admin@purezen.test',
                                                                                           '$2b$10$MTBW2G0DceuxmNYUY5w/ZuhbQMhfWOuhicSd.uPqxDH4u3n8g1Gby', 'ADMIN', NULL, NULL, TRUE),
                                                                                          ('Martin', 'Léa', 'lea@purezen.test',
                                                                                           '$2b$10$Y/TsLxGZCm8BVpBku67qy.r6VtqgDb6h.w/ZorQhOVyY03Ke/Nftm', 'CUSTOMER',
                                                                                           '12 rue des Oliviers, 83000 Toulon', '0600000000', TRUE);


-- 1 commande payée de Léa (user_id = 2)

INSERT INTO orders (order_number, status, total, shipping_address, paid_at, user_id) VALUES
    ('PZ-2026-0001', 'PAID', 829.00, '12 rue des Oliviers, 83000 Toulon', NOW(), 2);

-- ses 2 lignes (order_id = 1) : produit 1 = Chaise Hinoki, produit 2 = Table basse Kumo

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
                                                                         (1, 1, 1, 289.00),
                                                                         (1, 2, 1, 540.00);

