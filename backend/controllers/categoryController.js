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
