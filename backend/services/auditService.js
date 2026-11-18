/*
 * Le journal d’audit : qui a fait quoi, quand, et depuis quelle adresse IP. Il est rangé dans MongoDB.
 * J’ai choisi NoSQL parce que chaque événement est indépendant, sans jointure, et qu’on en écrit beaucoup plus qu’on n’en lit.
 * Je code de façon défensive : si MongoDB est arrêté, je le note dans le terminal, mais la connexion de l’utilisateur ne plante pas.
 * Jamais de mot de passe dans le journal. Pour l’admin : 50 événements par défaut, 200 au maximum, et 503 si MongoDB ne répond pas.
 *
 * In English: Writes and reads the security journal in MongoDB, without ever blocking the site.
 */
//journal d'audit : qui a fait quoi, quand, depuis quelle adresse IP
import {errorBuilder} from "../helper/errorBuilder.js";
import {insertAuditLog, findLastAuditLogs} from "../models/auditModel.js";

export const AUDIT_TYPES = [
    "REGISTER", "LOGIN_SUCCESS", "LOGIN_FAILED", "ACCOUNT_DELETED",
    "PRODUCT_CREATED", "PRODUCT_UPDATED", "PRODUCT_DELETED",
    "USER_DEACTIVATED", "USER_ACTIVATED", "ORDER_STATUS_CHANGED", "PROFILE_UPDATED", "IMAGE_UPLOADED", "EMAIL_VERIFIED", "NEWSLETTER_SENT",
];

// si MongoDB est arrêté, on note l'erreur dans le terminal
// mais le site continue de marcher (une connexion ne doit pas échouer à cause du journal)
// jamais de mot de passe dans le journal
export const logEvent = async (type, {email = null, ip = null, details = {}} = {}) => {
    try {
        await insertAuditLog({type, email, ip, details, created_at: new Date()});
    } catch (err) {
        console.error("Journal d'audit indisponible :", err.message);
    }
};

//admin : lire le journal (?limit=50 par défaut, 200 maximum ; ?type= facultatif)
export const getAuditLogs = async (query) => {
    const limit = query.limit === undefined ? 50 : Number(query.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 200) {
        throw errorBuilder("limit doit être un nombre entre 1 et 200.");
    }
    let type = null;
    if (query.type !== undefined) {
        if (typeof query.type !== "string" || !AUDIT_TYPES.includes(query.type)) {
            throw errorBuilder("Type d'événement inconnu.");
        }
        type = query.type;
    }
    try {
        return await findLastAuditLogs(limit, type);
    } catch (err) {
        console.error(err);
        throw errorBuilder("Journal d'audit indisponible.", 503);
    }
};
