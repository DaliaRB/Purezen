/*
 * Les e-mails envoyés par la boutique. Pour l'instant, un seul : la confirmation de l'adresse à l'inscription.
 * Le prénom vient de l'utilisateur : il est échappé avant d'être mis dans le HTML (pas de code caché dans l'e-mail).
 * Le lien mène à la page /confirmer-email du site, qui envoie le jeton à l'API.
 *
 * In English: Transactional e-mails (address confirmation link).
 */
import {getMailer, MAIL_FROM} from "../config/mail.js";

// Remplace < > & " ' par leur code HTML : un texte saisi par quelqu'un ne peut pas devenir du code dans l'e-mail.
const escapeHtml = (text) => String(text)
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");

// L'e-mail « Confirmez votre adresse » envoyé à l'inscription, avec le lien /confirmer-email?token=…
export const sendVerificationEmail = async ({email, firstName, token}) => {
    const link = `${process.env.CLIENT_URL}/confirmer-email?token=${token}`;
    await getMailer().sendMail({
        from: MAIL_FROM,
        to: email,
        subject: "Confirmez votre adresse e-mail · Pure Zen",
        text: `Bonjour ${firstName},\n\nPour confirmer votre adresse et pouvoir commander, ouvrez ce lien (valable 24 heures) :\n${link}\n\nSi vous n'avez pas créé de compte, ignorez cet e-mail.\n\nPure Zen`,
        html: `<p>Bonjour ${escapeHtml(firstName)},</p>
<p>Pour confirmer votre adresse et pouvoir commander, cliquez sur ce lien (valable 24 heures) :</p>
<p><a href="${link}">Confirmer mon adresse e-mail</a></p>
<p>Si vous n'avez pas créé de compte, ignorez cet e-mail.</p>
<p>Pure Zen</p>`,
    });
};
