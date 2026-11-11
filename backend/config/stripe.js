/* ===== À DIRE À L’ORAL =====
 * Je crée ici le client Stripe avec ma clé SECRÈTE de test (sk_test_…), lue dans le .env.
 * Je le crée seulement au premier paiement : sans clé, le reste du site fonctionne quand même.
 *
 * In English: Creates the Stripe client with the secret test key from .env, on first use.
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
