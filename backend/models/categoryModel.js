/*
 * Les requêtes SQL des pièces de la maison.
 *
 * In English: Reads rooms (categories) from MySQL.
 */
import db from "../config/database.js";
import {FIND_ALL_CATEGORIES, FIND_CATEGORY_BY_ID, SAFE_PLANTS_ROOM} from "../constants/dbConstants.js";

// Les 15 pièces avec leur nombre de meubles (requête FIND_ALL_CATEGORIES). Le « ? » reçoit le nom de la pièce
// « Plantes sans danger », qui compte aussi les plantes marquées sans danger.
export const findAllCategories = async () => {
    const [results] = await db.query(FIND_ALL_CATEGORIES, [SAFE_PLANTS_ROOM]);
    return results; //tableau de 15 pièces
};

// Une pièce par son id (requête préparée : l'id passe par un « ? »).
export const findCategoryById = async (categoryId) => {
    const [results] = await db.query(FIND_CATEGORY_BY_ID, [categoryId]);
    return results[0]; //la pièce, ou undefined si elle n'existe pas
};
