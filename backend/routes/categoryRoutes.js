/* ===== À DIRE À L’ORAL =====
 * Couche ROUTE : j’associe une adresse et une méthode HTTP à un controller.
 * Les pièces sont publiques : le menu « Pièces à vivre » et la page d’une pièce.
 *
 * In English: Public routes for rooms.
 * ===== */
import express from "express";
import {getAllCategories, getOneCategory} from "../controllers/categoryController.js";

const router = express.Router();

// =======MENU « PIÈCES À VIVRE »==========
router.get("/", getAllCategories);

// =======PAGE PIÈCE (la pièce + ses meubles)==========
router.get("/:id", getOneCategory);

export default router;
