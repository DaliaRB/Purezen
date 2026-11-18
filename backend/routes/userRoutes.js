/*
 * Supprimer mon compte (RGPD). Il faut être connecté.
 *
 * In English: Route to delete my own account.
 */
import express from "express";
import {deleteMe, myProfile, updateMyProfile} from "../controllers/userController.js";
import {authenticate} from "../middlewares/authMiddleware.js";

const router = express.Router();

// =======MON PROFIL : lire et corriger mes informations (RGPD : droit de rectification)==========
router.get("/me", authenticate, myProfile);
router.patch("/me", authenticate, updateMyProfile);

// =======SUPPRIMER MON COMPTE (RGPD)==========
router.delete("/me", authenticate, deleteMe);

export default router;
