/* ===== À DIRE À L'ORAL =====
 * GET /api/v1/products (catalogue avec ?universe=, ?material=, ?country=, ?pet_safe=, ?search=, ?sort=) et GET /api/v1/products/:id (fiche). Public.
 * ===== */
import express from "express";
import {getAllProducts, getOneProduct} from "../controllers/productController.js";

const router = express.Router();

// =======CATALOGUE (filtres, recherche, tri dans l'URL)==========
router.get("/", getAllProducts);

// =======FICHE PRODUIT==========
router.get("/:id", getOneProduct);

export default router;
