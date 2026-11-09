/* ===== À DIRE À L'ORAL =====
 * Couche MODEL : elle parle seulement à la base. Elle envoie la requête et renvoie les lignes, sans aucune logique.
 * const [results] = await db.query(...) : mysql2 renvoie [lignes, infos sur les colonnes] ; on garde les lignes.
 * results[0] : une seule pièce, ou undefined si l'id n'existe pas (le service en fera une 404).
 * ===== */
//model parle à la base : il envoie la requête et renvoie les lignes
import db from "../config/database.js";
import {FIND_ALL_CATEGORIES, FIND_CATEGORY_BY_ID} from "../constants/dbConstants.js";

export const findAllCategories = async () => {
    const [results] = await db.query(FIND_ALL_CATEGORIES);
    return results; //tableau de 15 pièces
};

export const findCategoryById = async (categoryId) => {
    const [results] = await db.query(FIND_CATEGORY_BY_ID, [categoryId]);
    return results[0]; //la pièce, ou undefined si elle n'existe pas
};
