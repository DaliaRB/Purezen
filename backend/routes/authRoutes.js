/*
 * Les routes du compte : s’inscrire, se connecter, se déconnecter, et « qui suis-je ? ».
 * Je limite les essais : 5 connexions par 15 minutes et 5 inscriptions par heure, par adresse IP. Au-delà : 429.
 *
 * In English: Account routes, with rate limits against brute force.
 */
import express from "express";
import rateLimit from "express-rate-limit";
import {login, logout, me, register} from "../controllers/authController.js";
import {authenticate} from "../middlewares/authMiddleware.js";

const router = express.Router();

// 5 essais RATÉS de connexion par 15 minutes et par adresse IP (force brute)
// skipSuccessfulRequests : une connexion réussie ne compte pas, donc se connecter et se déconnecter
// souvent ne bloque personne ; seul celui qui essaie des mots de passe faux est freiné
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    message: {error: "Trop de tentatives. Réessayez dans 15 minutes."},
});

// 5 inscriptions par heure et par adresse IP : freine celui qui testerait beaucoup d'emails
const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    message: {error: "Trop de tentatives. Réessayez dans une heure."},
});

router.post("/register", registerLimiter, register);
router.post("/login", loginLimiter, login);
router.post("/logout", logout);
router.get("/me", authenticate, me);

export default router;
