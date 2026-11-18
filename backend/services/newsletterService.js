/*
 * La newsletter, avec un DOUBLE CONSENTEMENT (ce que demande la CNIL pour un envoi commercial par e-mail) :
 *   1. subscribe : le visiteur donne son e-mail et coche la case → l'adresse est « en attente » et reçoit un lien ;
 *   2. confirm   : il clique sur le lien → l'adresse est « confirmée » ; sans clic, il ne reçoit jamais rien ;
 *   3. unsubscribe : chaque newsletter contient un lien qui EFFACE l'adresse (droit à l'effacement du RGPD).
 * Comme pour la confirmation du compte, on ne garde que l'EMPREINTE SHA-256 des jetons envoyés par e-mail.
 * Le message de l'inscription est toujours le même, que l'adresse soit nouvelle ou déjà inscrite :
 * un inconnu ne peut pas découvrir qui est abonné (énumération).
 *
 * In English: Newsletter with double opt-in, one-click unsubscribe and admin sending.
 */
import {createHash, randomBytes} from "node:crypto";
import {errorBuilder} from "../helper/errorBuilder.js";
import {checkText} from "../helper/checkUtils.js";
import {
    confirmSubscriber,
    countSubscribers,
    deleteSubscriber,
    findConfirmedSubscribers,
    findSubscriberByEmail,
    insertSubscriber,
    renewConfirmation,
    setUnsubscribeToken,
} from "../models/newsletterModel.js";
import {sendNewsletterConfirmation, sendNewsletterIssue} from "./mailService.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOKEN_REGEX = /^[a-f0-9]{64}$/;

//un jeton = 32 octets aléatoires (64 caractères) ; en base, seulement son empreinte
const newToken = () => randomBytes(32).toString("hex");
// L'empreinte SHA-256 d'un jeton : c'est elle qu'on range en base, jamais le jeton lui-même.
const hashToken = (token) => createHash("sha256").update(token).digest("hex");

export const NEUTRAL_MESSAGE = "Merci ! Si cette adresse n’est pas encore inscrite, un e-mail de confirmation vient de lui être envoyé.";

// Étape 1 du double consentement : on vérifie l'e-mail et la case, on enregistre l'adresse « en attente »
// et on envoie le lien de confirmation. Toujours le même message, pour ne rien révéler.
export const subscribe = async (body) => {
    const email = checkText(body?.email, "E-mail", 255).toLowerCase();
    if (!EMAIL_REGEX.test(email)) {
        throw errorBuilder("E-mail invalide.");
    }
    if (body?.consent !== true) {
        throw errorBuilder("Cochez la case pour accepter de recevoir la newsletter.");
    }

    const existing = await findSubscriberByEmail(email);
    if (existing?.status === "CONFIRMED") {
        return {message: NEUTRAL_MESSAGE}; //déjà abonné : on ne le dit pas, et on n'envoie rien
    }

    const token = newToken();
    if (existing) {
        await renewConfirmation(existing.subscriber_id, hashToken(token)); //toujours en attente : nouveau lien
    } else {
        //le lien de désinscription existe dès le début (la colonne est obligatoire) ; il sera renouvelé à chaque envoi
        await insertSubscriber(email, hashToken(token), hashToken(newToken()));
    }
    try {
        await sendNewsletterConfirmation({email, token});
    } catch (err) {
        console.error("Envoi de la confirmation newsletter impossible :", err.message);
    }
    return {message: NEUTRAL_MESSAGE};
};

// Étape 2 : le clic sur le lien. L'adresse passe « confirmée » si le lien existe et n'a pas expiré.
export const confirm = async (token) => {
    if (typeof token !== "string" || !TOKEN_REGEX.test(token)) {
        throw errorBuilder("Lien de confirmation invalide.");
    }
    const confirmed = await confirmSubscriber(hashToken(token));
    if (!confirmed) {
        throw errorBuilder("Lien invalide ou expiré : inscrivez-vous à nouveau depuis le bas de page.");
    }
};

// Le lien de désinscription : l'adresse est effacée de la base.
export const unsubscribe = async (token) => {
    if (typeof token !== "string" || !TOKEN_REGEX.test(token)) {
        throw errorBuilder("Lien de désinscription invalide.");
    }
    //même réponse si l'adresse était déjà effacée : la personne obtient ce qu'elle voulait
    await deleteSubscriber(hashToken(token));
};

// ===========ADMIN=============

// Transforme le comptage SQL en {confirmed, pending} pour l'écran de l'admin.
export const getNewsletterStats = async () => {
    const stats = {confirmed: 0, pending: 0};
    for (const row of await countSubscribers()) {
        if (row.status === "CONFIRMED") stats.confirmed = Number(row.count);
        if (row.status === "PENDING") stats.pending = Number(row.count);
    }
    return stats;
};

//envoie la newsletter aux abonnés CONFIRMÉS seulement ; chacun reçoit un lien de désinscription neuf
export const sendNewsletter = async (body) => {
    const subject = checkText(body?.subject, "Objet", 120);
    const message = checkText(body?.message, "Message", 5000);
    const subscribers = await findConfirmedSubscribers();
    if (subscribers.length === 0) {
        throw errorBuilder("Aucun abonné confirmé : rien à envoyer.");
    }
    let sent = 0;
    for (const subscriber of subscribers) {
        const unsubscribeToken = newToken();
        await setUnsubscribeToken(subscriber.subscriber_id, hashToken(unsubscribeToken));
        try {
            await sendNewsletterIssue({email: subscriber.email, subject, message, unsubscribeToken});
            sent += 1;
        } catch (err) {
            console.error(`Newsletter non envoyée à un abonné (${subscriber.subscriber_id}) :`, err.message);
        }
    }
    return {sent, total: subscribers.length};
};
