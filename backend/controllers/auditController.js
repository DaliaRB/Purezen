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