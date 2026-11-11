/* ===== À DIRE À L’ORAL =====
 * Je fabrique ici une erreur PRÉVUE, avec son message et son code HTTP (400 par défaut). C’est repris de mon formateur.
 * expected = true veut dire : ce message peut être montré au client, il ne révèle rien de la base.
 *
 * In English: Builds an expected error with a message and an HTTP status code.
 * ===== */
export const errorBuilder = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.expected = true; //erreur prévue par MON code : son message peut être montré au client
    return error;
}
