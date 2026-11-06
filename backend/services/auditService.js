/* ===== À DIRE À L'ORAL =====
 * Rôle : le journal d'audit (qui a fait quoi, quand, depuis quelle IP), stocké dans MongoDB.
 * Pourquoi NoSQL : chaque événement est un document indépendant, sans jointure, dont le contenu varie ; on écrit souvent, on lit rarement.
 * Style DÉFENSIF : si MongoDB est arrêté, logEvent note l'erreur dans le terminal mais ne fait pas échouer la connexion de l'utilisateur.
 * Jamais de mot de passe dans le journal.
 * Lecture admin : limit entre 1 et 200, type dans une liste fermée ; MongoDB arrêté → 503 (service indisponible).
 * ===== */
//journal d'audit : qui a fait quoi, quand, depuis quelle adresse IP
import {errorBuilder} from "../helper/errorBuilder.js";
import {insertAuditLog, findLastAuditLogs} from "../models/auditModel.js";

export const AUDIT_TYPES = [
    "REGISTER", "LOGIN_SUCCESS", "LOGIN_FAILED", "ACCOUNT_DELETED",
    "PRODUCT_CREATED", "PRODUCT_UPDATED", "PRODUCT_DELETED",
    "USER_DEACTIVATED", "USER_ACTIVATED", "ORDER_STATUS_CHANGED",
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
