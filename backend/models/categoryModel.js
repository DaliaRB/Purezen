/* ===== À DIRE À L’ORAL =====
 * Couche MODEL : elle parle seulement à la base, sans aucune logique.
 * mysql2 renvoie [lignes, infos sur les colonnes] : je garde les lignes.
 * Si la pièce n’existe pas, je renvoie undefined, et c’est le service qui en fera une 404.
 *
 * In English: Reads rooms (categories) from MySQL.
 * ===== */
//model parle à la base : il envoie la requête et renvoie les lignes
import db from "../config/database.js";
import {FIND_ALL_CATEGORIES, FIND_CATEGORY_BY_ID, SAFE_PLANTS_ROOM} from "../constants/dbConstants.js";

export const findAllCategories = async () => {
    const [results] = await db.query(FIND_ALL_CATEGORIES, [SAFE_PLANTS_ROOM]);
    return results; //tableau de 15 pièces
};

export const findCategoryById = async (categoryId) => {
    const [results] = await db.query(FIND_CATEGORY_BY_ID, [categoryId]);
    return results[0]; //la pièce, ou undefined si elle n'existe pas
};
