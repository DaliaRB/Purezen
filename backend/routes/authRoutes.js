/*
 * Les routes du compte. Inscription, confirmation de l’e-mail, connexion et déconnexion.
 * Le nombre d’essais est limité pour bloquer les attaques.
 *
 * In English. Account routes, with rate limits and a proof of work against bots.
 */
import express from "express";
import rateLimit from "express-rate-limit";
import {login, logout, me, register, resendVerification, verifyEmail} from "../controllers/authController.js";
import {authenticate} from "../middlewares/authMiddleware.js";
import {checkTrap, giveProof, requireProof} from "../middlewares/robotMiddleware.js";

const router = express.Router();

// 5 essais RATÉS de connexion par 15 minutes et par adresse IP, force brute
// skipSuccessfulRequests. Une connexion réussie ne compte pas, donc se connecter et se déconnecter
// souvent ne bloque personne. Seul celui qui essaie des mots de passe faux est freiné
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    message: {error: "Trop de tentatives. Réessayez dans 15 minutes."},
});

// 5 inscriptions par heure et par adresse IP. Freine celui qui testerait beaucoup d'emails
const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    message: {error: "Trop de tentatives. Réessayez dans une heure."},
});

// 3 e-mails de confirmation par heure et par IP. On ne transforme pas le site en machine à envoyer des e-mails
const resendLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 3,
    message: {error: "Trop de demandes. Réessayez dans une heure."},
});

// 10 essais de lien par 15 minutes. Deviner un jeton de 64 caractères est impossible, mais on freine quand même
const verifyLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {error: "Trop de tentatives. Réessayez dans 15 minutes."},
});

//le petit calcul demandé avant une inscription, une connexion, un e-mail ou une commande
router.get("/proof", giveProof);

router.post("/register", checkTrap, requireProof, registerLimiter, register);
router.post("/verify-email", verifyLimiter, verifyEmail);
router.post("/resend-verification", requireProof, resendLimiter, authenticate, resendVerification);
router.post("/login", requireProof, loginLimiter, login);
router.post("/logout", logout);
router.get("/me", authenticate, me);

export default router;
