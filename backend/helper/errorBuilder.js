/*
 * Crée une erreur prévue, avec son message et son code HTTP.
 *
 * In English: Builds an expected error with a message and an HTTP status code.
 */
export const errorBuilder = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.expected = true; //erreur prévue par MON code : son message peut être montré au client
    return error;
}
