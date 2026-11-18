/*
 * La connexion au serveur d'e-mails (SMTP), avec nodemailer.
 * En local et dans Docker, c'est Mailpit : un faux serveur qui garde les e-mails et les montre sur http://localhost:8025.
 * Aucun e-mail ne part sur internet. En production, on mettrait un vrai service (SMTP_HOST, identifiants dans le .env).
 *
 * In English: SMTP transport (Mailpit in development and Docker).
 */
import nodemailer from "nodemailer";

let transport = null;

//créé à la première utilisation, avec les réglages du .env (ou de docker-compose.yml)
export const getMailer = () => {
    if (!transport) {
        transport = nodemailer.createTransport({
            host: process.env.SMTP_HOST || "localhost",
            port: Number(process.env.SMTP_PORT) || 1025,
            secure: false, //Mailpit n'utilise pas TLS ; un vrai service l'exigerait
        });
    }
    return transport;
};

export const MAIL_FROM = process.env.MAIL_FROM || "Pure Zen <no-reply@purezen.test>";
