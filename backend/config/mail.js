/*
 * La connexion au serveur d’e-mails avec nodemailer.
 * En local et dans Docker, c’est Mailpit, donc aucun e-mail ne part sur internet.
 *
 * In English. SMTP transport, Mailpit in development and Docker.
 */
import nodemailer from "nodemailer";

let transport = null;

//Mailpit, en local, n'a ni compte ni chiffrement. Un vrai service, SMTP_USER rempli, demande les deux
//port 465 → chiffré dès le début. Autre port → STARTTLS obligatoire, le mot de passe ne part jamais en clair
export const securityOptions = (env = process.env) => {
    if (!env.SMTP_USER) return {secure: false};
    const secure = Number(env.SMTP_PORT) === 465;
    return {secure, requireTLS: !secure, auth: {user: env.SMTP_USER, pass: env.SMTP_PASSWORD}};
};

//créé à la première utilisation, avec les réglages du .env, ou de docker-compose.yml
export const getMailer = () => {
    if (!transport) {
        transport = nodemailer.createTransport({
            host: process.env.SMTP_HOST || "localhost",
            port: Number(process.env.SMTP_PORT) || 1025,
            ...securityOptions(),
        });
    }
    return transport;
};

export const MAIL_FROM = process.env.MAIL_FROM || "Pure Zen <no-reply@purezen.test>";
