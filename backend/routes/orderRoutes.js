/*
 * Les routes des commandes, toutes réservées aux personnes connectées.
 * /orders/me est déclaré avant /orders/:id, sinon « me » serait pris pour un id.
 *
 * In English: Order routes, all behind authentication.
 */
import express from "express";
import {addOrder, myOrder, myOrders} from "../controllers/orderController.js";
import {authenticate} from "../middlewares/authMiddleware.js";
import {requireVerifiedEmail} from "../middlewares/verifiedEmailMiddleware.js";

const router = express.Router();

//toutes les routes des commandes demandent d'être connecté
router.use(authenticate);

router.post("/", requireVerifiedEmail, addOrder);      //créer la commande + page de paiement Stripe (adresse confirmée)
router.get("/me", myOrders);     //mes commandes (avant /:id, sinon « me » serait pris pour un id)
router.get("/:id", myOrder);     //le détail d'une de MES commandes

export default router;
