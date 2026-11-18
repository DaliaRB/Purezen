/*
 * Le model des meubles. Les valeurs arrivent déjà vérifiées par le service.
 * Chaque filtre est envoyé deux fois, parce que chaque ligne du WHERE contient deux « ? ».
 * Le tri vient de la liste blanche, jamais d’un texte tapé par l’utilisateur.
 * lockProduct et decreaseStock reçoivent la connexion de la transaction, comme saveBook chez mon formateur.
 *
 * In English: Reads and writes furniture in MySQL, including the locked reads used by orders.
 */
//la couche qui parle à la base : elle envoie la requête SQL et renvoie les lignes
import db from "../config/database.js";
import {
    FIND_ALL_PRODUCTS,
    COUNT_PRODUCTS,
    PRODUCT_SORTS,
    FIND_PRODUCT_BY_ID,
    FIND_PRODUCTS_BY_CATEGORY,
    INSERT_PRODUCT,
    UPDATE_PRODUCT,
    DELETE_PRODUCT,
    LOCK_PRODUCT,
    DECREASE_STOCK,
    INCREASE_STOCK,
    FIND_MATERIALS,
    FIND_COUNTRIES,
    FIND_BEST_SELLERS,
} from "../constants/dbConstants.js";

// filters = { universe, material, country, petSafe, search } (déjà vérifiés par le service)
// sort = "name", "price_asc" ou "price_desc" (déjà vérifié par le service)
//chaque filtre est envoyé deux fois : (? IS NULL OR colonne = ?)
const filterParams = ({universe, material, country, petSafe, search}) => [
    universe, universe,
    material, material,
    country, country,
    petSafe, petSafe,
    search, search,
];

// page = {limit, offset} pour une seule page du catalogue (facultatif : sans page, tous les meubles)
export const findAllProducts = async (filters, sort, page) => {
    let sql = FIND_ALL_PRODUCTS + PRODUCT_SORTS[sort]; //le tri vient de la liste blanche
    const params = filterParams(filters);
    if (page) {
        sql += " LIMIT ? OFFSET ?"; //les nombres passent aussi par des « ? »
        params.push(page.limit, page.offset);
    }
    const [results] = await db.query(sql, params);
    return results;
};

//pagination : combien de meubles correspondent aux filtres, toutes pages confondues
export const countProducts = async (filters) => {
    const [results] = await db.query(COUNT_PRODUCTS, filterParams(filters));
    return Number(results[0].total);
};

// Un meuble par son id, avec sa pièce et son univers (jointure avec categories).
export const findProductById = async (productId) => {
    const [results] = await db.query(FIND_PRODUCT_BY_ID, [productId]);
    return results[0];
};

//withPetSafe = true pour la pièce « Plantes sans danger » : on ajoute tous les articles sans danger
export const findProductsByCategory = async (categoryId, withPetSafe = false) => {
    const [results] = await db.query(FIND_PRODUCTS_BY_CATEGORY, [categoryId, withPetSafe]);
    return results;
};

//p = meuble déjà vérifié par le service ; l'ordre suit les ? de la requête
const productValues = (p) => [
    p.name, p.description, p.price, p.stock, p.dimensions, p.material,
    p.country_of_origin, p.image_url, p.image_alt, p.pet_safe, p.category_id,
];

// Ajoute un meuble déjà vérifié par le service ; renvoie son nouvel id (insertId).
export const saveProduct = async (product) => {
    const [result] = await db.query(INSERT_PRODUCT, productValues(product));
    return result.insertId; //l'id créé par AUTO_INCREMENT
};

// Modifie un meuble déjà vérifié ; renvoie true si le meuble existait.
export const updateProduct = async (productId, product) => {
    const [result] = await db.query(UPDATE_PRODUCT, [...productValues(product), productId]);
    return result.affectedRows > 0; //false si l'id n'existe pas
};

// Supprime un meuble. MySQL refuse (clé étrangère) s'il est dans une commande : le service traduit en 409.
export const deleteProduct = async (productId) => {
    const [result] = await db.query(DELETE_PRODUCT, [productId]);
    return result.affectedRows > 0;
};

//fonctions de la commande : elles reçoivent la connexion de la transaction
export const lockProduct = async (connection, productId) => {
    const [results] = await connection.query(LOCK_PRODUCT, [productId]);
    return results[0];
};

// Baisse le stock pendant la transaction de commande (le stock est « réservé » dès la commande).
export const decreaseStock = async (connection, productId, quantity) => {
    await connection.query(DECREASE_STOCK, [quantity, productId]);
};

// Rend le stock quand une page de paiement expire sans paiement.
export const increaseStock = async (connection, productId, quantity) => {
    await connection.query(INCREASE_STOCK, [quantity, productId]);
};

//les matériaux et les pays déjà utilisés par au moins un meuble
export const findProductOptions = async () => {
    const [[materials], [countries]] = await Promise.all([db.query(FIND_MATERIALS), db.query(FIND_COUNTRIES)]);
    return {materials: materials.map((r) => r.value), countries: countries.map((r) => r.value)};
};

/* En résumé : des requêtes préparées, un tri sûr, et des fonctions qui travaillent dans la transaction de commande. */

// Les meilleures ventes de l'accueil (GET /products/best-sellers) : limit vient du service (4).
// sold arrive en texte depuis MySQL (SUM) : on le remet en nombre.
export const findBestSellers = async (limit) => {
    const [results] = await db.query(FIND_BEST_SELLERS, [limit]);
    return results.map((p) => ({...p, sold: Number(p.sold)}));
};
