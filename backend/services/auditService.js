/*
 * Le journal d’audit dans MongoDB. Qui a fait quoi, et quand.
 * Si MongoDB est arrêté, le site continue de marcher.
 *
 * In English. Writes and reads the security journal in MongoDB, without ever blocking the site.
 */
import {errorBuilder} from "../helper/errorBuilder.js";
import {insertAuditLog, findLastAuditLogs} from "../models/auditModel.js";

export const AUDIT_TYPES = [
    "REGISTER", "LOGIN_SUCCESS", "LOGIN_FAILED", "ACCOUNT_DELETED",
    "PRODUCT_CREATED", "PRODUCT_UPDATED", "PRODUCT_DELETED",
    "USER_DEACTIVATED", "USER_ACTIVATED", "ORDER_STATUS_CHANGED", "PROFILE_UPDATED", "IMAGE_UPLOADED", "EMAIL_VERIFIED",
    "BOT_BLOCKED",
];

// Écrit un événement dans le journal, sans jamais de mot de passe.
// Si MongoDB est arrêté, on le note dans le terminal et le site continue.
export const logEvent = async (type, {email = null, ip = null, details = {}} = {}) => {
    try {
        await insertAuditLog({type, email, ip, details, created_at: new Date()});
    } catch (err) {
        console.error("Journal d'audit indisponible :", err.message);
    }
};

//admin. Lire le journal, ?limit=50 par défaut, 200 maximum. ?type= facultatif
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
