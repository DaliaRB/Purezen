/* ===== Rappel =====
 * crée le client Stripe avec la clé SECRÈTE de test (sk_test_…) du .env.
 * Créé au premier paiement seulement : sans clé, le reste de l'API fonctionne quand même.
 * Sécurité : la clé secrète ne quitte jamais le serveur ; le navigateur ne la voit pas.
 * ===== */
//connexion à Stripe avec la clé SECRÈTE de test (sk_test_…) du .env
// on la crée seulement au premier paiement : sans clé, le reste de l'API marche quand même
import Stripe from "stripe";

let stripe = null;

export const getStripe = () => {
    if (!stripe) {
        if (!process.env.STRIPE_SECRET_KEY) {
            throw new Error("STRIPE_SECRET_KEY manquante dans le .env");
        }
        stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    }
    return stripe;
};
