/* ===== Rappel =====
 * Rôle : la route appelée PAR STRIPE (pas par le navigateur) quand un paiement est accepté ou expiré.
 * 1) vérifier la signature (sinon 400) ; 2) traiter l'événement ; 3) répondre {received: true}.
 * En cas d'erreur 500, Stripe renverra le message plus tard (il réessaie).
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
