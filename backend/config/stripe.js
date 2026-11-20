/*
 * Le client Stripe, créé avec ma clé secrète de test lue dans le .env.
 *
 * In English. Creates the Stripe client with the secret test key from .env, on first use.
 */
import Stripe from "stripe";

let stripe = null;

// Donne l’objet Stripe, créé la première fois avec la clé secrète du .env.
export const getStripe = () => {
    if (!stripe) {
        if (!process.env.STRIPE_SECRET_KEY) {
            throw new Error("STRIPE_SECRET_KEY manquante dans le .env");
        }
        stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    }
    return stripe;
};
