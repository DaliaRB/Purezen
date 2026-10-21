//service contient la logique métier : vérifier, calculer,
// transformer les données avant de les donner au controller.

import{findAllProducts} from "../models/productModel.js";
export const getProducts =()=>findAllProducts();
