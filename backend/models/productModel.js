//la couche qui parle à la base.
// Il envoie la requête SQL et renvoie les lignes
import db from "../config/database.js";
import {FIND_ALL_PRODUCTS} from "../constants/dbConstants.js";

export const findAllProducts = async (univers) => {
    const [results] = await db.query(FIND_ALL_PRODUCTS, [univers, univers]);
    return results;
};