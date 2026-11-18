/*
 * Je renvoie le journal d’audit à l’administrateur (GET /api/v1/admin/audit).
 *
 * In English: Returns the audit journal to the administrator.
 */
import {sendError} from "../helper/errorHandler.js";
import {getAuditLogs} from "../services/auditService.js";

// GET /api/v1/admin/audit : l'onglet « Journal » de l'admin.
// Le controller lit les filtres de l'URL (?limit, ?type), demande les événements au service, renvoie le JSON.
// Si MongoDB est arrêté, le service lance une erreur 503 et sendError la renvoie proprement.
export const readAuditLogs = async (req, res) => {
    try{
        const logs = await getAuditLogs(req.query);
        return res.json(logs);
    } catch (error) {
        return  sendError(res, error);
    }
};