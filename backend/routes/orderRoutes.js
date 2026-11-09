/* ===== Rappel=====
 * router.use(authenticate) : TOUTES les routes des commandes demandent d'être connecté.
 * /me est déclaré AVANT /:id, sinon Express prendrait « me » pour un identifiant.
 * ===== */
import express from "express";
import {addOrder, myOrder, myOrders} from "../controllers/orderController.js";
import {authenticate} from "../middlewares/authMiddleware.js";

const router = express.Router();

//toutes les routes des commandes demandent d'être connecté
router.use(authenticate);

router.post("/", addOrder);      //créer la commande + page de paiement Stripe
router.get("/me", myOrders);     //mes commandes (avant /:id, sinon « me » serait pris pour un id)
router.get("/:id", myOrder);     //le détail d'une de MES commandes

export default router;
