/*
 * Les routes publiques des pièces de la maison.
 *
 * In English: Public routes for rooms.
 */
import express from "express";
import {getAllCategories, getOneCategory} from "../controllers/categoryController.js";

const router = express.Router();

// =======MENU « PIÈCES À VIVRE »==========
router.get("/", getAllCategories);

// =======PAGE PIÈCE (la pièce + ses meubles)==========
router.get("/:id", getOneCategory);

export default router;
