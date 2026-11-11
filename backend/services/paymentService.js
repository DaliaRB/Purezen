/* ===== À DIRE À L’ORAL =====
 * Je crée ici la page de paiement Stripe Checkout, et je vérifie la signature des messages de Stripe.
 * Les prix sont envoyés en centimes, à partir des prix lus en base.
 * Sans signature valide, je refuse le message : n’importe qui pourrait sinon marquer une commande comme payée.
 *
 * In English: Creates the Stripe Checkout session and verifies webhook signatures.
 * ===== */
//tout ce qui parle à Stripe est ici
import {getStripe} from "../config/stripe.js";

//crée la page de paiement Stripe (Checkout) avec les prix lus dans la base
// Stripe compte en centimes : 289.00 € → 28900
export const createCheckoutSession = (orderId, lines) => {
    return getStripe().checkout.sessions.create({
        mode: "payment",
        line_items: lines.map((line) => ({
            quantity: line.quantity,
            price_data: {
                currency: "eur",
                unit_amount: Math.round(line.unitPrice * 100),
                product_data: {name: line.name},
            },
        })),
        metadata: {order_id: String(orderId)},
        success_url: `${process.env.CLIENT_URL}/commande/merci?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.CLIENT_URL}/panier`,
        expires_at: Math.floor(Date.now() / 1000) + 30 * 60, //la page de paiement expire après 30 minutes
    });
};

//vérifie que le message vient vraiment de Stripe (signature calculée avec STRIPE_WEBHOOK_SECRET)
// si quelqu'un d'autre envoie un faux « paiement accepté », la signature est fausse → erreur
export const readStripeEvent = (rawBody, signature) => {
    return getStripe().webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET);
};
