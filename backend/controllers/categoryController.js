/* ===== À DIRE À L’ORAL =====
 * Couche CONTROLLER : je lis la requête, j’appelle le service, je renvoie la réponse.
 * Le try/catch attrape toute erreur et la passe à sendError : une mauvaise requête ne fait jamais tomber le serveur.
 *
 * In English: HTTP layer for rooms.
 * ===== */
// J'importe le SERVICE (il va chercher les catégories dans la base).
import {sendError} from "../helper/errorHandler.js";
import {getCategories, getCategoryWithProducts} from "../services/categoryService.js";

export const getAllCategories = async (req, res) => {
    try {
        const categories = await getCategories();
        return res.json(categories); //par défaut 200 (ok)
    } catch (err) {
        return sendError(res, err);
    }
};

export const getOneCategory = async (req, res) => {
    try {
        const category = await getCategoryWithProducts(req.params.id);
        return res.json(category);
    } catch (err) {
        return sendError(res, err);
    }
};
