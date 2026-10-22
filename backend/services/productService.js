//service contient la logique métier : vérifier, calculer,
// transformer les données avant de les donner au controller. il fait le « contrôle à l’entrée ».
//il fait le contrôle à l’entrée

import{findAllProducts} from "../models/productModel.js";
export const getProducts =(univers)=>{
    const AllUnivers =["INDOOR", "KIDS", "OUTDOOR", "PLANTS", "PETS"]
    if (univers === undefined){
        return findAllProducts(null)
    }else if (!AllUnivers.includes(univers)){
        const error = new Error("Univers inconnu")
        error.status = 400
        throw error
    } else{
        return findAllProducts(univers);
    }
};

