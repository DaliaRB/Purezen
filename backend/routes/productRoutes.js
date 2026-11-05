import express from "express";
import {getAllProducts, getOneProduct} from "../controllers/productController.js";

const router = express.Router();

// =======CATALOGUE (filtres, recherche, tri dans l'URL)==========
router.get("/", getAllProducts);

// =======FICHE PRODUIT==========
router.get("/:id", getOneProduct);

export default router;
