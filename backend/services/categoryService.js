/* ===== À DIRE À L’ORAL =====
 * Le service des pièces : je vérifie l’id, je cherche la pièce (404 si elle n’existe pas), puis ses meubles.
 * Une pièce sans meuble renvoie une liste vide, et le front affiche « Cette pièce arrive bientôt ».
 *
 * In English: Business logic for rooms: checks the id and returns the room with its furniture.
 * ===== */
//service contient la logique métier : vérifier, calculer,
// transformer les données avant de les donner au controller.
import {errorBuilder} from "../helper/errorBuilder.js";
import {checkId} from "../helper/checkUtils.js";
import {findAllCategories, findCategoryById} from "../models/categoryModel.js";
import {findProductsByCategory} from "../models/productModel.js";

export const getCategories = () => findAllCategories();

//page pièce : la pièce + ses meubles (tableau vide → le front affiche « bientôt »)
export const getCategoryWithProducts = async (id) => {
    const categoryId = checkId(id, "Identifiant de la pièce");
    const category = await findCategoryById(categoryId);
    if (!category) {
        throw errorBuilder("Pièce introuvable.", 404);
    }
    const products = await findProductsByCategory(categoryId);
    return {...category, products};
};
