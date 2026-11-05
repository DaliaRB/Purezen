export const errorBuilder = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.expected = true; //erreur prévue par MON code : son message peut être montré au client
    return error;
}
