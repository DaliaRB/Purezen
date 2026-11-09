/* ===== À DIRE À L'ORAL =====
 * Couche ROUTE : associe une adresse et une méthode HTTP à un controller.
 * GET /api/v1/categories (menu « Pièces à vivre ») et GET /api/v1/categories/:id (page pièce). Public.
 * ===== */
import express from "express";
import {getAllCategories, getOneCategory} from "../controllers/categoryController.js";

const router = express.Router();

// =======MENU « PIÈCES À VIVRE »==========
router.get("/", getAllCategories);

// =======PAGE PIÈCE (la pièce + ses meubles)==========
router.get("/:id", getOneCategory);

export default router;
