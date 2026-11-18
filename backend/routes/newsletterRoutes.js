/*
 * Les routes publiques de la newsletter. Pas besoin d'être connecté : un visiteur peut s'abonner.
 * Les limites d'essais empêchent d'utiliser le formulaire pour envoyer des e-mails en masse à des inconnus.
 *
 * In English: Public newsletter routes (subscribe, confirm, unsubscribe), rate limited.
 */
import express from "express";
import rateLimit from "express-rate-limit";
import {confirmNewsletter, subscribeNewsletter, unsubscribeNewsletter} from "../controllers/newsletterController.js";

const router = express.Router();

// 5 inscriptions par heure et par IP : chaque inscription envoie un e-mail
const subscribeLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    message: {error: "Trop de demandes. Réessayez dans une heure."},
});

// 10 essais de lien par 15 minutes
const tokenLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {error: "Trop de tentatives. Réessayez dans 15 minutes."},
});

router.post("/subscribe", subscribeLimiter, subscribeNewsletter);
router.post("/confirm", tokenLimiter, confirmNewsletter);
router.post("/unsubscribe", tokenLimiter, unsubscribeNewsletter);

export default router;
