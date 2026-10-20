//service contient la logique métier : vérifier, calculer,
// transformer les données avant de les donner au controller.

import {findAllCategories} from "../models/categoryModel.js";

export const getCategories = () => findAllCategories();