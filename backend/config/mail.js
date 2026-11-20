/*
 * La connexion au serveur d’e-mails avec nodemailer.
 * En local et dans Docker, c’est Mailpit, donc aucun e-mail ne part sur internet.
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
