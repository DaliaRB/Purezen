/* ===== À DIRE À L’ORAL =====
 * Supprimer mon compte (RGPD). Il faut être connecté.
 *
 * In English: Route to delete my own account.
 * ===== */
import express from "express";
import {deleteMe} from "../controllers/userController.js";
import {authenticate} from "../middlewares/authMiddleware.js";

const router = express.Router();

// =======SUPPRIMER MON COMPTE (RGPD)==========
router.delete("/me", authenticate, deleteMe);

export default router;
