/* ===== À DIRE À L'ORAL =====
 * Rôle : renvoyer le journal d'audit à l'administrateur (GET /api/v1/admin/audit).
 * ===== */
import {sendError} from "../helper/errorHandler.js";
import {getAuditLogs} from "../services/auditService.js";

export const readAuditLogs = async (req, res) => {
    try{
        const logs = await getAuditLogs(req.query);
        return res.json(logs);
    } catch (error) {
        return  sendError(res, error);
    }
};