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
