/*
 * Le controller qui reçoit les messages de Stripe.
 * Je vérifie d’abord la signature (400 si elle est fausse), puis je traite l’événement, et je réponds à Stripe que c’est reçu.
 *
 * In English: Receives Stripe webhooks, checks the signature, then updates the order.
 */
//Stripe appelle cette route quand un paiement est accepté ou expiré
import {sendError} from "../helper/errorHandler.js";
import {readStripeEvent} from "../services/paymentService.js";
import {handleStripeEvent} from "../services/orderService.js";

// POST /api/v1/webhooks/stripe : Stripe nous prévient qu'un paiement est fini (ou que la page a expiré).
// 1. On vérifie la signature avec le texte BRUT de la requête : c'est pour ça que cette route passe avant express.json.
// 2. Signature fausse → 400 : un pirate ne peut pas envoyer un faux « paiement accepté ».
// 3. On répond 200 vite, sinon Stripe renvoie le même message plusieurs fois.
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
