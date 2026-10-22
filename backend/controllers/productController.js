// J'importe le SERVICE (il va chercher les meubles dans la base).

import {getProducts} from "../services/productService.js";

export const getAllProducts = async (req, res) => {
    try {
        const products = await getProducts(req.query.universe) //par defaut 200 ok
        return res.json(products)
    } catch (err) {
        console.error(err)
        if (err.statusCode === 400) {
            return res.status(400).json({error: "Univers inconnu."});
        }
        return res.status(500).json({error: "Internal Server Error."})
    }
}