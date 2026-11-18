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

//newsletter, étape 1 : « confirmez votre inscription » (double consentement)
export const sendNewsletterConfirmation = async ({email, token}) => {
    const link = `${process.env.CLIENT_URL}/newsletter/confirmer?token=${token}`;
    await getMailer().sendMail({
        from: MAIL_FROM,
        to: email,
        subject: "Confirmez votre inscription à la newsletter · Pure Zen",
        text: `Bonjour,\n\nVous avez demandé à recevoir la newsletter Pure Zen. Pour confirmer, ouvrez ce lien (valable 24 heures) :\n${link}\n\nSans clic de votre part, vous ne recevrez rien et votre adresse sera oubliée.\n\nPure Zen`,
        html: `<p>Bonjour,</p>
<p>Vous avez demandé à recevoir la newsletter Pure Zen. Pour confirmer, cliquez sur ce lien (valable 24 heures) :</p>
<p><a href="${link}">Confirmer mon inscription</a></p>
<p>Sans clic de votre part, vous ne recevrez rien.</p>
<p>Pure Zen</p>`,
    });
};

//une newsletter : le texte écrit par l'admin est échappé, chaque abonné a son propre lien de désinscription
export const sendNewsletterIssue = async ({email, subject, message, unsubscribeToken}) => {
    const link = `${process.env.CLIENT_URL}/newsletter/desinscription?token=${unsubscribeToken}`;
    const paragraphs = message.split(/\n{2,}/).map((p) => `<p>${escapeHtml(p).replaceAll("\n", "<br>")}</p>`).join("\n");
    await getMailer().sendMail({
        from: MAIL_FROM,
        to: email,
        subject,
        text: `${message}\n\n—\nSe désinscrire en un clic : ${link}`,
        html: `${paragraphs}\n<hr>\n<p style="font-size:12px">Vous recevez cet e-mail car vous êtes inscrit à la newsletter Pure Zen. <a href="${link}">Se désinscrire en un clic</a></p>`,
        headers: {"List-Unsubscribe": `<${link}>`}, //bouton « se désabonner » des messageries
    });
};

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
