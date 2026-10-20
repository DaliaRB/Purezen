// J'importe le SERVICE (il va chercher les catégories dans la base).

import { getCategories } from "../services/categoryService.js";
export const getAllCategories = async (req, res) => {
    try {
        const categories = await getCategories()
        return res.json(categories) //par default 200(ok)

    } catch(err) {
        console.error(err);
        return res.status(500).json({error: "Internal Server Error."}); //500(erreur du serveur, securite message neutre)

    }
}