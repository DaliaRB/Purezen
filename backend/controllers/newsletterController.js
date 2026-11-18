/*
 * Le controller de la newsletter : il reçoit la requête HTTP, appelle le service et renvoie la réponse.
 * Routes publiques (/api/v1/newsletter) : s'inscrire, confirmer, se désinscrire.
 * Routes admin (/api/v1/admin/newsletter) : voir le nombre d'abonnés, envoyer une newsletter (tracé dans le journal).
 *
 * In English: HTTP layer for the newsletter.
 */
import {sendError} from "../helper/errorHandler.js";
import {confirm, getNewsletterStats, sendNewsletter, subscribe, unsubscribe} from "../services/newsletterService.js";
import {logEvent} from "../services/auditService.js";

// POST /api/v1/newsletter/subscribe : le formulaire du pied de page.
// Réponse 202 (« accepté ») : l'inscription ne sera finie qu'après le clic dans l'e-mail.
export const subscribeNewsletter = async (req, res) => {
    try {
        const result = await subscribe(req.body);
        return res.status(202).json(result); //202 : demande acceptée, elle se termine par le clic dans l'e-mail
    } catch (err) {
        return sendError(res, err);
    }
};

// POST /api/v1/newsletter/confirm : la page /newsletter/confirmer envoie ici le jeton du lien.
export const confirmNewsletter = async (req, res) => {
    try {
        await confirm(req.body?.token);
        return res.json({message: "Inscription confirmée : vous recevrez la newsletter Pure Zen."});
    } catch (err) {
        return sendError(res, err);
    }
};

// POST /api/v1/newsletter/unsubscribe : le lien « Se désinscrire » de chaque newsletter mène ici.
export const unsubscribeNewsletter = async (req, res) => {
    try {
        await unsubscribe(req.body?.token);
        return res.json({message: "Vous êtes désinscrit : votre adresse a été effacée."});
    } catch (err) {
        return sendError(res, err);
    }
};

// ===========ADMIN=============

// GET /api/v1/admin/newsletter : nombre d'abonnés confirmés et en attente (onglet « Newsletter »).
export const newsletterStats = async (req, res) => {
    try {
        return res.json(await getNewsletterStats());
    } catch (err) {
        return sendError(res, err);
    }
};

// POST /api/v1/admin/newsletter/send : l'admin envoie une newsletter.
// Après l'envoi, on note dans le journal qui a envoyé quoi et à combien de personnes.
export const sendNewsletterIssueController = async (req, res) => {
    try {
        const result = await sendNewsletter(req.body);
        await logEvent("NEWSLETTER_SENT", {email: req.user.email, ip: req.ip, details: {subject: req.body.subject, sent: result.sent}});
        return res.json({message: `Newsletter envoyée à ${result.sent} abonné${result.sent > 1 ? "s" : ""}.`, ...result});
    } catch (err) {
        return sendError(res, err);
    }
};
