/*
 * Commander demande une adresse e-mail confirmée : on évite les commandes passées avec une fausse adresse
 * (le client ne recevrait ni confirmation ni suivi). Ce middleware se place APRÈS authenticate.
 *
 * In English: Blocks ordering until the customer has confirmed their e-mail address.
 */
export const requireVerifiedEmail = (req, res, next) => {
    if (!req.user?.email_verified) {
        return res.status(403).json({error: "Confirmez votre adresse e-mail avant de commander (lien reçu à l'inscription)."});
    }
    next();
};
