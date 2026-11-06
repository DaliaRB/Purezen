/* ===== À DIRE À L'ORAL =====
 * Rôle : fabrique une erreur PRÉVUE avec un message et un code HTTP (400 par défaut). Repris du formateur.
 * expected = true : le message peut être montré au client (il ne révèle rien de la base).
 * ===== */
export const errorBuilder = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.expected = true; //erreur prévue par MON code : son message peut être montré au client
    return error;
}
