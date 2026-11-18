/*
 * Je crée ici le client Stripe avec ma clé SECRÈTE de test (sk_test_…), lue dans le .env.
 * Je le crée seulement au premier paiement : sans clé, le reste du site fonctionne quand même.
 *
 * In English: Creates the Stripe client with the secret test key from .env, on first use.
 */
//connexion à Stripe avec la clé SECRÈTE de test (sk_test_…) du .env
// on la crée seulement au premier paiement : sans clé, le reste de l'API marche quand même
import Stripe from "stripe";

let stripe = null;

// Donne l'objet Stripe, créé avec la clé secrète du .env (sk_test_… en mode test).
// Créé à la première utilisation : les tests peuvent ainsi remplacer Stripe par un faux sans clé.
// Qui l'appelle ? paymentService.js (créer la page de paiement, vérifier le webhook).
export const getStripe = () => {
    if (!stripe) {
        if (!process.env.STRIPE_SECRET_KEY) {
            throw new Error("STRIPE_SECRET_KEY manquante dans le .env");
        }
        stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    }
    return stripe;
};
