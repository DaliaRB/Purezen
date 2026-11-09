/* ===== Rappel =====
 * POST /api/v1/webhooks/stripe avec express.raw : on garde le corps BRUT, sinon la signature de Stripe ne peut pas être vérifiée.
 * ===== */
import express from "express";
import {stripeWebhook} from "../controllers/webhookController.js";

const router = express.Router();

//express.raw : on garde le corps BRUT, sinon Stripe ne peut pas vérifier la signature
router.post("/stripe", express.raw({type: "application/json"}), stripeWebhook);

export default router;
