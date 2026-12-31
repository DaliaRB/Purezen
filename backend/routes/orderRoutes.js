/*
 * Les routes des commandes, réservées aux personnes connectées.
 *
 * In English. Order routes, all behind authentication.
 */
import express from "express";
import rateLimit from "express-rate-limit";
import {addOrder, myOrder, myOrders} from "../controllers/orderController.js";
import {authenticate} from "../middlewares/authMiddleware.js";
import {requireProof} from "../middlewares/robotMiddleware.js";
import {requireVerifiedEmail} from "../middlewares/verifiedEmailMiddleware.js";

const router = express.Router();

// 10 commandes par heure et par compte. Une commande réserve le stock pendant 30 minutes
// sans limite, une seule personne pourrait bloquer tout le stock sans jamais payer
const orderLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    keyGenerator: (req) => `user-${req.user.id}`, //après authenticate, req.user existe toujours
    message: {error: "Trop de commandes. Réessayez dans une heure."},
});

//toutes les routes des commandes demandent d'être connecté
router.use(authenticate);

router.post("/", requireVerifiedEmail, requireProof, orderLimiter, addOrder);      //créer la commande + page de paiement Stripe, adresse confirmée
router.get("/me", myOrders);     //mes commandes, avant /:id, sinon « me » serait pris pour un id
router.get("/:id", myOrder);     //le détail d'une de MES commandes

export default router;
