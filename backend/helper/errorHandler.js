/* ===== À DIRE À L'ORAL =====
 * Rôle : une seule façon de répondre en cas d'erreur, dans tous les controllers (appelé dans le catch).
 * Erreur prévue (errorBuilder) → son code (400, 401, 403, 404, 409) et son message clair.
 * Erreur imprévue (base arrêtée, Stripe, bug) → 500 avec un message NEUTRE ; le détail reste dans le terminal (console.error).
 * Question possible : « Pourquoi ne pas renvoyer err.message ? » → il pourrait révéler la structure de la base (OWASP : fuite d'informations).
 * ===== */
//une seule façon de répondre en cas d'erreur, pour tous les controllers
// erreur prévue (créée avec errorBuilder) : on renvoie son code et son message
// toute autre erreur (base arrêtée, Stripe, bug) : message neutre, le détail reste dans le terminal
// (une erreur de Stripe a aussi un statusCode, mais son message ne doit pas sortir)
export const sendError = (res, err) => {
    if (err.expected) {
        return res.status(err.statusCode).json({error: err.message});
    }
    console.error(err);
    return res.status(500).json({error: "Internal Server Error."});
};
