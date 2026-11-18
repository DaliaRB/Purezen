/*
 * Le service des pièces : je vérifie l’id, je cherche la pièce (404 si elle n’existe pas), puis ses meubles.
 * Une pièce sans meuble renvoie une liste vide, et le front affiche « Cette pièce arrive bientôt ».
 *
 * In English: Business logic for rooms: checks the id and returns the room with its furniture.
 */
//service contient la logique métier : vérifier, calculer,
// transformer les données avant de les donner au controller.
import {errorBuilder} from "../helper/errorBuilder.js";
import {checkId} from "../helper/checkUtils.js";
import {findAllCategories, findCategoryById} from "../models/categoryModel.js";
import {findProductsByCategory} from "../models/productModel.js";
import {SAFE_PLANTS_ROOM} from "../constants/dbConstants.js";

// Les pièces pour le menu (on transmet simplement ce que renvoie le model).
export const getCategories = () => findAllCategories();

//page pièce : la pièce + ses meubles (tableau vide → le front affiche « bientôt »)
export const getCategoryWithProducts = async (id) => {
    const categoryId = checkId(id, "Identifiant de la pièce");
    const category = await findCategoryById(categoryId);
    if (!category) {
        throw errorBuilder("Pièce introuvable.", 404);
    }
    //« Plantes sans danger » est une sélection : ses articles + toutes les plantes non toxiques du site
    const products = await findProductsByCategory(categoryId, category.name === SAFE_PLANTS_ROOM);
    return {...category, products};
};
