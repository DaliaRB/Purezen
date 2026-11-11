/* ===== À DIRE À L’ORAL =====
 * La route que Stripe appelle. Elle lit le corps BRUT (express.raw), car la signature est calculée dessus.
 *
 * In English: Stripe webhook route, reading the raw body for the signature check.
 * ===== */
import express from "express";
import {stripeWebhook} from "../controllers/webhookController.js";

const router = express.Router();

//express.raw : on garde le corps BRUT, sinon Stripe ne peut pas vérifier la signature
router.post("/stripe", express.raw({type: "application/json"}), stripeWebhook);

export default router;
