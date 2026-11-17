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

export const findRevenue = async () => {
    const [result] = await db.query(STATS_REVENUE);
    return result[0]; //{revenue, paid_orders}
};

export const countOrdersByStatus = async () => {
    const [result] = await db.query(STATS_ORDERS_BY_STATUS);
    return result; //[{status, count}, …]
};

export const countCustomers = async () => {
    const [result] = await db.query(STATS_CUSTOMERS);
    return result[0].customers;
};

export const findLowStock = async (threshold) => {
    const [result] = await db.query(FIND_LOW_STOCK, [threshold]);
    return result;
};
