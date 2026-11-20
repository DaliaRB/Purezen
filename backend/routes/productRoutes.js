/*
 * Les routes publiques du catalogue et de la fiche d’un meuble.
 *
 * In English: Public routes for the catalogue and a product page.
 */
import express from "express";
import {bestSellers, getAllProducts, getOneProduct, productOptions} from "../controllers/productController.js";
import {identifyAdmin} from "../middlewares/authMiddleware.js";

const router = express.Router();

// =======CATALOGUE (filtres, recherche, tri dans l'URL)==========
router.get("/", identifyAdmin, getAllProducts); //stock exact seulement pour un admin connecté

// =======MATÉRIAUX ET PAYS DÉJÀ UTILISÉS (avant /:id, sinon « options » serait pris pour un id)==========
router.get("/options", productOptions);

// =======MEILLEURES VENTES DE L'ACCUEIL (avant /:id, pour la même raison)==========
router.get("/best-sellers", bestSellers);

// =======FICHE PRODUIT==========
router.get("/:id", identifyAdmin, getOneProduct);

export default router;
