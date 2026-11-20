/*
 * Pour commander, il faut avoir confirmé son adresse e-mail.
 * Ce middleware passe après authenticate.
 *
 * In English. Blocks ordering until the customer has confirmed their e-mail address.
 */
export const requireVerifiedEmail = (req, res, next) => {
    if (!req.user?.email_verified) {
        return res.status(403).json({error: "Confirmez votre adresse e-mail avant de commander (lien reçu à l'inscription)."});
    }
    next();
};
