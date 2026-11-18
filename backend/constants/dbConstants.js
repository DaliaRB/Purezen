/*
 * J’ai rangé toutes mes requêtes SQL au même endroit.
 * Chaque valeur qui vient de l’utilisateur passe par un « ? » : c’est une requête préparée, donc pas d’injection SQL.
 * Pour les filtres, j’écris WHERE (? IS NULL OR colonne = ?) : si j’envoie null, le filtre est « éteint ».
 * On ne peut pas mettre de « ? » dans un ORDER BY : le tri passe par la liste blanche PRODUCT_SORTS.
 * Je choisis mes colonnes une par une (jamais SELECT *) : le hash du mot de passe ne peut pas sortir par erreur.
 * FOR UPDATE verrouille la ligne d’un meuble pendant la transaction de commande.
 *
 * In English: Every SQL query of the app, written once, with ? placeholders (prepared statements).
 */
//toutes les requêtes SQL de l'API, préparées (paramètres ?)
// les valeurs qui viennent de l'utilisateur passent TOUJOURS par des ? (requêtes préparées)

//===========CATEGORIES==============

//pièce « sélection » : elle montre aussi tous les articles marqués sans danger pour les animaux (les plantes non toxiques)
export const SAFE_PLANTS_ROOM = "Plantes sans danger";

//left join garde les pièces vides ; on compte les meubles de chaque pièce
// (pour la pièce « Plantes sans danger », on compte aussi tous les articles sans danger)
// si ça vaut zéro, le front affichera « bientôt »
export const FIND_ALL_CATEGORIES = `
    SELECT c.category_id,
           c.name,
           c.universe,
           c.display_order,
           COUNT(p.product_id) AS product_count
    FROM categories AS c
             LEFT JOIN products AS p
                       ON p.category_id = c.category_id OR (c.name = ? AND p.pet_safe = TRUE)
    GROUP BY c.category_id, c.name, c.universe, c.display_order
    ORDER BY c.universe, c.display_order
`;

export const FIND_CATEGORY_BY_ID = `
    SELECT category_id, name, universe, display_order
    FROM categories
    WHERE category_id = ?
`;

//===========PRODUCTS==============

//colonnes utiles pour la grille du catalogue + nom de la pièce et univers
// chaque filtre peut être « éteint » : si on envoie null, ? IS NULL est vrai et la ligne laisse tout passer
// chaque ligne a 2 ? : on envoie chaque valeur 2 fois
//pagination : le nombre total de meubles qui correspondent aux filtres (mêmes « ? » que FIND_ALL_PRODUCTS)
export const COUNT_PRODUCTS = `
    SELECT COUNT(*) AS total
    FROM products AS p
             JOIN categories AS c ON c.category_id = p.category_id
    WHERE (? IS NULL OR c.universe = ?)
      AND (? IS NULL OR p.material = ?)
      AND (? IS NULL OR p.country_of_origin = ?)
      AND (? IS NULL OR p.pet_safe = ?)
      AND (? IS NULL OR p.name LIKE ?)
`;

export const FIND_ALL_PRODUCTS = `
    SELECT p.product_id,
           p.name,
           p.price,
           p.stock,
           p.material,
           p.country_of_origin,
           p.image_url,
           p.image_alt,
           p.pet_safe,
           p.category_id,
           c.name AS category_name,
           c.universe
    FROM products AS p
             JOIN categories AS c ON c.category_id = p.category_id
    WHERE (? IS NULL OR c.universe = ?)
      AND (? IS NULL OR p.material = ?)
      AND (? IS NULL OR p.country_of_origin = ?)
      AND (? IS NULL OR p.pet_safe = ?)
      AND (? IS NULL OR p.name LIKE ?)
`;

//le tri : on ne peut pas mettre de ? dans ORDER BY,
// alors on choisit dans une liste fermée (liste blanche) : rien d'autre ne peut être ajouté à la requête
export const PRODUCT_SORTS = {
    name: "ORDER BY p.name",
    price_asc: "ORDER BY p.price ASC, p.name",
    price_desc: "ORDER BY p.price DESC, p.name",
};

//fiche produit : toutes les infos d'un meuble
export const FIND_PRODUCT_BY_ID = `
    SELECT p.product_id,
           p.name,
           p.description,
           p.price,
           p.stock,
           p.dimensions,
           p.material,
           p.country_of_origin,
           p.image_url,
           p.image_alt,
           p.pet_safe,
           p.category_id,
           c.name AS category_name,
           c.universe
    FROM products AS p
             JOIN categories AS c ON c.category_id = p.category_id
    WHERE p.product_id = ?
`;

//page pièce : les meubles d'une pièce
export const FIND_PRODUCTS_BY_CATEGORY = `
    SELECT product_id,
           name,
           price,
           stock,
           material,
           country_of_origin,
           image_url,
           image_alt,
           pet_safe
    FROM products
    WHERE category_id = ?
       OR (? = TRUE AND pet_safe = TRUE)
    ORDER BY name
`;

//admin : ajouter, modifier, supprimer un meuble
export const INSERT_PRODUCT = `
    INSERT INTO products (name, description, price, stock, dimensions, material,
                          country_of_origin, image_url, image_alt, pet_safe, category_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const UPDATE_PRODUCT = `
    UPDATE products
    SET name = ?,
        description = ?,
        price = ?,
        stock = ?,
        dimensions = ?,
        material = ?,
        country_of_origin = ?,
        image_url = ?,
        image_alt = ?,
        pet_safe = ?,
        category_id = ?
    WHERE product_id = ?
`;

export const DELETE_PRODUCT = `
    DELETE
    FROM products
    WHERE product_id = ?
`;

//commande : FOR UPDATE verrouille la ligne du meuble jusqu'à la fin de la transaction
// (deux clients ne peuvent pas acheter le dernier exemplaire en même temps)
export const LOCK_PRODUCT = `
    SELECT product_id, name, price, stock
    FROM products
    WHERE product_id = ?
        FOR UPDATE
`;

export const DECREASE_STOCK = `
    UPDATE products
    SET stock = stock - ?
    WHERE product_id = ?
`;

export const INCREASE_STOCK = `
    UPDATE products
    SET stock = stock + ?
    WHERE product_id = ?
`;

//matériaux et pays déjà utilisés : ils remplissent les filtres du catalogue et les suggestions du formulaire admin
export const FIND_MATERIALS = `
    SELECT DISTINCT material AS value
    FROM products
    ORDER BY material
`;

export const FIND_COUNTRIES = `
    SELECT DISTINCT country_of_origin AS value
    FROM products
    ORDER BY country_of_origin
`;

//===========USERS==============

//le hash du mot de passe n'est lu QUE pour la connexion
export const FIND_USER_BY_EMAIL = `
    SELECT user_id, last_name, first_name, email, password_hash, role, is_active, email_verified
    FROM users
    WHERE email = ?
    LIMIT 1
`;

//ici pas de password_hash : cette requête sert à savoir qui est connecté
export const FIND_USER_BY_ID = `
    SELECT user_id, last_name, first_name, email, role, is_active, email_verified
    FROM users
    WHERE user_id = ?
    LIMIT 1
`;

//role n'est pas envoyé : la base met CUSTOMER par défaut (personne ne peut s'inscrire ADMIN)
export const INSERT_USER = `
    INSERT INTO users (last_name, first_name, email, password_hash)
    VALUES (?, ?, ?, ?)
`;

//RGPD : les commandes restent, mais user_id passe à NULL (ON DELETE SET NULL)
export const DELETE_USER = `
    DELETE
    FROM users
    WHERE user_id = ?
`;

export const FIND_ALL_USERS = `
    SELECT user_id, last_name, first_name, email, role, is_active, created_at
    FROM users
    ORDER BY created_at DESC
`;

export const UPDATE_IS_ACTIVE = `
    UPDATE users
    SET is_active = ?
    WHERE user_id = ?
`;

//===========ORDERS==============

export const INSERT_ORDER = `
    INSERT INTO orders (order_number, total, shipping_address, user_id)
    VALUES (?, ?, ?, ?)
`;

export const INSERT_ORDER_ITEM = `
    INSERT INTO order_items (order_id, product_id, quantity, unit_price)
    VALUES (?, ?, ?, ?)
`;

export const UPDATE_ORDER_SESSION = `
    UPDATE orders
    SET stripe_session_id = ?
    WHERE order_id = ?
`;

//Stripe confirme le paiement : on ne passe en PAID qu'une commande encore en attente
export const MARK_ORDER_PAID = `
    UPDATE orders
    SET status = 'PAID',
        paid_at = NOW(),
        stripe_payment_intent_id = ?
    WHERE stripe_session_id = ?
      AND status = 'PENDING_PAYMENT'
`;

export const LOCK_PENDING_ORDER_BY_SESSION = `
    SELECT order_id
    FROM orders
    WHERE stripe_session_id = ?
      AND status = 'PENDING_PAYMENT'
        FOR UPDATE
`;

export const UPDATE_ORDER_STATUS = `
    UPDATE orders
    SET status = ?
    WHERE order_id = ?
`;

export const FIND_ORDER_ITEMS = `
    SELECT oi.product_id, p.name, oi.quantity, oi.unit_price
    FROM order_items AS oi
             JOIN products AS p ON p.product_id = oi.product_id
    WHERE oi.order_id = ?
`;

//« mes commandes » : seulement celles de la personne connectée
export const FIND_ORDERS_BY_USER = `
    SELECT order_id, order_number, ordered_at, status, total
    FROM orders
    WHERE user_id = ?
    ORDER BY ordered_at DESC
`;

//AND user_id = ? : un client ne peut pas lire la commande d'un autre en changeant l'id dans l'URL
export const FIND_ORDER_BY_ID_FOR_USER = `
    SELECT order_id, order_number, ordered_at, status, total, shipping_address, paid_at
    FROM orders
    WHERE order_id = ?
      AND user_id = ?
`;

//admin : toutes les commandes, avec des filtres facultatifs
// LEFT JOIN : une commande d'un compte supprimé n'a plus d'utilisateur, mais elle reste dans la liste
// (status et search sont des paramètres ?, jamais collés dans le SQL)
// (? IS NULL OR …) : si le filtre est vide, la condition est toujours vraie
export const FIND_ORDERS_FILTERED = `
    SELECT o.order_id, o.order_number, o.ordered_at, o.status, o.total, u.email
    FROM orders AS o
             LEFT JOIN users AS u ON u.user_id = o.user_id
    WHERE (? IS NULL OR o.status = ?)
      AND (? IS NULL OR o.order_number LIKE ?)
    ORDER BY o.ordered_at DESC
`;

//admin : le détail d'une commande, avec le client (nom et e-mail) s'il existe encore
export const FIND_ORDER_BY_ID_FOR_ADMIN = `
    SELECT o.order_id, o.order_number, o.ordered_at, o.status, o.total, o.shipping_address, o.paid_at,
           u.first_name, u.last_name, u.email
    FROM orders AS o
             LEFT JOIN users AS u ON u.user_id = o.user_id
    WHERE o.order_id = ?
`;

//===========TABLEAU DE BORD ADMIN==============

//chiffre d'affaires : seulement l'argent vraiment encaissé (payée, expédiée ou livrée)
export const STATS_REVENUE = `
    SELECT COALESCE(SUM(total), 0) AS revenue, COUNT(*) AS paid_orders
    FROM orders
    WHERE status IN ('PAID', 'SHIPPED', 'DELIVERED')
`;

//nombre de commandes pour chaque statut (GROUP BY : une ligne par statut)
export const STATS_ORDERS_BY_STATUS = `
    SELECT status, COUNT(*) AS count
    FROM orders
    GROUP BY status
`;

//nombre de clients (les comptes admin ne sont pas comptés)
export const STATS_CUSTOMERS = `
    SELECT COUNT(*) AS customers
    FROM users
    WHERE role = 'CUSTOMER'
`;

//meubles à réapprovisionner : stock inférieur ou égal au seuil, les ruptures d'abord
export const FIND_LOW_STOCK = `
    SELECT product_id, name, stock
    FROM products
    WHERE stock <= ?
    ORDER BY stock, name
`;

//===========CONFIRMATION DE L'E-MAIL==============

//on range l'EMPREINTE du jeton (SHA-256) et sa date de fin : 24 heures
export const SET_VERIFICATION = `
    UPDATE users
    SET verification_token_hash = ?,
        verification_expires_at = DATE_ADD(NOW(), INTERVAL 24 HOUR)
    WHERE user_id = ?
`;

//le lien n'est valable que s'il n'a pas expiré
export const FIND_USER_BY_VERIFICATION = `
    SELECT user_id, email
    FROM users
    WHERE verification_token_hash = ?
      AND verification_expires_at > NOW()
    LIMIT 1
`;

//adresse confirmée : le jeton est effacé, il ne peut servir qu'une fois
export const MARK_EMAIL_VERIFIED = `
    UPDATE users
    SET email_verified          = TRUE,
        verification_token_hash = NULL,
        verification_expires_at = NULL
    WHERE user_id = ?
`;

//===========NEWSLETTER==============

export const FIND_SUBSCRIBER_BY_EMAIL = `
    SELECT subscriber_id, email, status
    FROM newsletter_subscribers
    WHERE email = ?
    LIMIT 1
`;

//nouvel abonné : en attente tant qu'il n'a pas cliqué sur le lien de confirmation (24 h)
export const INSERT_SUBSCRIBER = `
    INSERT INTO newsletter_subscribers (email, confirm_token_hash, confirm_expires_at, unsubscribe_token_hash)
    VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 24 HOUR), ?)
`;

//abonné encore en attente qui redemande : un nouveau lien remplace l'ancien
export const RENEW_SUBSCRIBER_CONFIRMATION = `
    UPDATE newsletter_subscribers
    SET confirm_token_hash = ?,
        confirm_expires_at = DATE_ADD(NOW(), INTERVAL 24 HOUR)
    WHERE subscriber_id = ?
`;

//le clic sur le lien : seulement si le lien est encore valable
export const CONFIRM_SUBSCRIBER = `
    UPDATE newsletter_subscribers
    SET status             = 'CONFIRMED',
        confirmed_at       = NOW(),
        confirm_token_hash = NULL,
        confirm_expires_at = NULL
    WHERE confirm_token_hash = ?
      AND confirm_expires_at > NOW()
`;

//désinscription : l'adresse est effacée (RGPD), pas seulement désactivée
export const DELETE_SUBSCRIBER_BY_UNSUBSCRIBE = `
    DELETE
    FROM newsletter_subscribers
    WHERE unsubscribe_token_hash = ?
`;

export const COUNT_SUBSCRIBERS = `
    SELECT status, COUNT(*) AS count
    FROM newsletter_subscribers
    GROUP BY status
`;

export const FIND_CONFIRMED_SUBSCRIBERS = `
    SELECT subscriber_id, email
    FROM newsletter_subscribers
    WHERE status = 'CONFIRMED'
`;

//à chaque envoi, un lien de désinscription neuf (on ne garde que son empreinte)
export const SET_UNSUBSCRIBE_TOKEN = `
    UPDATE newsletter_subscribers
    SET unsubscribe_token_hash = ?
    WHERE subscriber_id = ?
`;

//===========MON PROFIL==============

//les informations du client connecté (jamais le hash du mot de passe)
export const FIND_PROFILE = `
    SELECT user_id, last_name, first_name, email, address, phone, created_at
    FROM users
    WHERE user_id = ?
    LIMIT 1
`;

//l'e-mail et le rôle ne se modifient pas ici : seulement le nom, le prénom, l'adresse et le téléphone
export const UPDATE_PROFILE = `
    UPDATE users
    SET last_name  = ?,
        first_name = ?,
        address    = ?,
        phone      = ?
    WHERE user_id = ?
`;

/* En résumé : des requêtes préparées partout, une liste blanche pour le tri, et un verrou FOR UPDATE pour la commande. */
