/*
 * Les routes du compte : s’inscrire, confirmer son e-mail, se connecter, se déconnecter, et « qui suis-je ? ».
 * Je limite les essais : 5 connexions ratées par 15 minutes, 5 inscriptions et 3 renvois d’e-mail par heure, par adresse IP. Au-delà : 429.
 *
 * In English: Account routes, with rate limits against brute force.
 */
import express from "express";
import rateLimit from "express-rate-limit";
import {login, logout, me, register, resendVerification, verifyEmail} from "../controllers/authController.js";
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

// 3 e-mails de confirmation par heure et par IP : on ne transforme pas le site en machine à envoyer des e-mails
const resendLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 3,
    message: {error: "Trop de demandes. Réessayez dans une heure."},
});

// 10 essais de lien par 15 minutes : deviner un jeton de 64 caractères est impossible, mais on freine quand même
const verifyLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {error: "Trop de tentatives. Réessayez dans 15 minutes."},
});

router.post("/register", registerLimiter, register);
router.post("/verify-email", verifyLimiter, verifyEmail);
router.post("/resend-verification", resendLimiter, authenticate, resendVerification);
router.post("/login", loginLimiter, login);
router.post("/logout", logout);
router.get("/me", authenticate, me);

export default router;
