/*
 * Renvoie le journal d’audit à l’administrateur.
 *
 * In English: Returns the audit journal to the administrator.
 */
import {sendError} from "../helper/errorHandler.js";
import {getAuditLogs} from "../services/auditService.js";

// GET /admin/audit : renvoie les derniers événements du journal à l’administrateur.
export const readAuditLogs = async (req, res) => {
    try{
        const logs = await getAuditLogs(req.query);
        return res.json(logs);
    } catch (error) {
        return  sendError(res, error);
    }
};