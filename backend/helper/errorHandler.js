/*
 * Répond aux erreurs de la même façon dans tous les controllers.
 * Une erreur imprévue renvoie 500 avec un message neutre, le détail reste dans le terminal.
 *
 * In English: Sends one consistent error response: clear message for expected errors, neutral 500 otherwise.
 */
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
