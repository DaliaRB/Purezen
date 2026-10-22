//service contient la logique métier : vérifier, calculer,
// transformer les données avant de les donner au controller. il fait le « contrôle à l’entrée ».
//il fait le contrôle à l’entrée
import {errorBuilder} from "../helper/errorBuilder.js";
import {findAllProducts} from "../models/productModel.js";

export const getProducts = (univers) => {
    const AllUnivers = ["INDOOR", "KIDS", "OUTDOOR", "PLANTS", "PETS"]
    if (univers === undefined) {
        return findAllProducts(null)

    }
    if (typeof univers !== "string") {
        throw errorBuilder("Univers inconnu")
    }
    const cleanUnivers = univers.trim().toUpperCase()
    if (!AllUnivers.includes(cleanUnivers)) {
        throw errorBuilder("Univers inconnu")
    }
    return findAllProducts(cleanUnivers)
};


