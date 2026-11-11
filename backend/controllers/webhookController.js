/* ===== À DIRE À L’ORAL =====
 * Le controller qui reçoit les messages de Stripe.
 * Je vérifie d’abord la signature (400 si elle est fausse), puis je traite l’événement, et je réponds à Stripe que c’est reçu.
 *
 * In English: Receives Stripe webhooks, checks the signature, then updates the order.
 * ===== */
//Stripe appelle cette route quand un paiement est accepté ou expiré
import {sendError} from "../helper/errorHandler.js";
import {readStripeEvent} from "../services/paymentService.js";
import {handleStripeEvent} from "../services/orderService.js";

export const stripeWebhook = async (req, res) => {
    let event;
    try {
        //req.body est ici le texte brut (express.raw) : la signature est calculée dessus
        event = readStripeEvent(req.body, req.headers["stripe-signature"]);
    } catch {
        return res.status(400).json({error: "Signature invalide."});
    }

    try {
        await handleStripeEvent(event);
        return res.json({received: true});
    } catch (err) {
        return sendError(res, err); //500 → Stripe renverra le message plus tard
    }
};
