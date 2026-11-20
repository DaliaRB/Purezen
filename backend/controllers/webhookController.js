/*
 * Le controller qui reçoit les messages de Stripe après un paiement.
 *
 * In English: Receives Stripe webhooks, checks the signature, then updates the order.
 */
import {sendError} from "../helper/errorHandler.js";
import {readStripeEvent} from "../services/paymentService.js";
import {handleStripeEvent} from "../services/orderService.js";

// POST /webhooks/stripe : Stripe prévient que le paiement est fini ou que la page a expiré.
// On vérifie d’abord la signature, sinon on répond 400.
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
