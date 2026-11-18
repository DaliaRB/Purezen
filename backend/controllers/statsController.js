/*
 * Le controller du tableau de bord : il appelle le service et renvoie le JSON.
 * La route est derrière authenticate + authorizeRoles("ADMIN"), comme toutes les routes /admin.
 *
 * In English: HTTP layer for the admin dashboard.
 */
import {sendError} from "../helper/errorHandler.js";
import {getDashboard} from "../services/statsService.js";

// GET /api/v1/admin/stats : les chiffres de la « Vue d'ensemble » (calculés par MySQL dans statsService).
export const dashboard = async (req, res) => {
    try {
        const stats = await getDashboard();
        return res.json(stats);
    } catch (err) {
        return sendError(res, err);
    }
};
