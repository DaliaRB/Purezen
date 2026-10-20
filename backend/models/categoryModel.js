//model parle a la base il envoie la req

import db from "../config/database.js";
import {FIND_ALL_CATEGORIES} from "../constants/dbConstants.js";

export const findAllCategories = async () => {
    const [results] = await db.query(FIND_ALL_CATEGORIES);
    return results;
};
//renvoie un tableau de 15 piece