/* ===== Rappel =====
 * DELETE /api/v1/users/me : supprimer SON compte (RGPD).
 * authenticate d'abord : il faut être connecté.
 * ===== */
import express from "express";
import {deleteMe} from "../controllers/userController.js";
import {authenticate} from "../middlewares/authMiddleware.js";

const router = express.Router();

// =======SUPPRIMER MON COMPTE (RGPD)==========
router.delete("/me", authenticate, deleteMe);

export default router;
