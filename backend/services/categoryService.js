/* ===== À DIRE À L'ORAL =====
 * Couche SERVICE : la logique métier, entre le controller et le model.
 * getCategoryWithProducts : vérifie l'id, cherche la pièce (404 si absente), puis ses meubles.
 * Une pièce sans meuble renvoie products: [] → le front affiche « Cette pièce arrive bientôt ».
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
