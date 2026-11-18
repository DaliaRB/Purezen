/*
 * Les chiffres du tableau de bord admin : quatre petites requêtes de lecture (SUM, COUNT, GROUP BY).
 * Elles ne modifient rien, donc pas besoin de transaction.
 *
 * In English: Read-only queries for the admin dashboard figures.
 */
import db from "../config/database.js";
import {
    STATS_REVENUE,
    STATS_ORDERS_BY_STATUS,
    STATS_CUSTOMERS,
    FIND_LOW_STOCK,
} from "../constants/dbConstants.js";

// SUM des commandes payées, expédiées ou livrées : l'argent vraiment encaissé.
export const findRevenue = async () => {
    const [result] = await db.query(STATS_REVENUE);
    return result[0]; //{revenue, paid_orders}
};

// COUNT … GROUP BY status : une ligne par statut.
export const countOrdersByStatus = async () => {
    const [result] = await db.query(STATS_ORDERS_BY_STATUS);
    return result; //[{status, count}, …]
};

// Nombre de comptes clients (les admins ne comptent pas).
export const countCustomers = async () => {
    const [result] = await db.query(STATS_CUSTOMERS);
    return result[0].customers;
};

// Les meubles dont le stock est inférieur ou égal au seuil (3), les ruptures d'abord.
export const findLowStock = async (threshold) => {
    const [result] = await db.query(FIND_LOW_STOCK, [threshold]);
    return result;
};
