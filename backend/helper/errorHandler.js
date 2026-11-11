/* ===== À DIRE À L’ORAL =====
 * Une seule façon de répondre quand ça se passe mal, dans tous les controllers.
 * Erreur prévue → son code (400, 401, 403, 404, 409) et un message clair.
 * Erreur imprévue (base arrêtée, bug…) → 500 avec un message neutre ; le détail reste dans le terminal.
 * Question possible : « Pourquoi ne pas renvoyer err.message ? » → il pourrait dévoiler la structure de la base à un pirate.
 *
 * In English: Sends one consistent error response: clear message for expected errors, neutral 500 otherwise.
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
