/* ===== Rappel =====
 * Routes du compte : register, login, logout (publiques) et me (connecté).
 * rateLimit : 5 essais de connexion par 15 minutes et par IP → protection contre la force brute (429 au 6e).
 * registerLimiter : 5 inscriptions par heure et par IP → on ne peut pas tester des centaines d'emails.
 * ===== */
import express from "express";
import rateLimit from "express-rate-limit";
import {login, logout, me, register} from "../controllers/authController.js";
import {authenticate} from "../middlewares/authMiddleware.js";

const router = express.Router();

// 5 essais de connexion par 15 minutes et par adresse IP (force brute)
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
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
