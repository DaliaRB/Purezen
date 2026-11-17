/*
 * Le catalogue et la fiche d’un meuble, publics.
 * Filtres possibles dans l’URL : universe, material, country, pet_safe, search, sort.
 *
 * In English: Public routes for the catalogue and a product page.
 */
import express from "express";
import {getAllProducts, getOneProduct, productOptions} from "../controllers/productController.js";

const router = express.Router();

// =======CATALOGUE (filtres, recherche, tri dans l'URL)==========
router.get("/", getAllProducts);

// =======MATÉRIAUX ET PAYS DÉJÀ UTILISÉS (avant /:id, sinon « options » serait pris pour un id)==========
router.get("/options", productOptions);

// =======FICHE PRODUIT==========
router.get("/:id", getOneProduct);

export default router;
