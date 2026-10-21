// J'importe le SERVICE (il va chercher les meubles dans la base).

import {getProducts} from "../services/productService.js";
export const getAllProducts = async (req,res)=>{
    try {
        const products = await getProducts() //par defaut 200 ok
        return res.json(products)
    } catch (err){
        console.error(err)
        return res.status(500).json({error:"Internal Server Error."})
    }
}