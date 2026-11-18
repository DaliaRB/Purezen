/*
 * Le tableau de bord admin : je rassemble les chiffres en un seul objet, prêt à afficher.
 * Les quatre requêtes sont lancées en même temps (Promise.all) : elles ne dépendent pas les unes des autres.
 * Tous les statuts sont renvoyés, même à 0, pour que le front n'ait pas à deviner ceux qui manquent.
 *
 * In English: Builds the admin dashboard summary (revenue, orders per status, customers, low stock).
 */
import {countCustomers, countOrdersByStatus, findLowStock, findRevenue} from "../models/statsModel.js";

//un meuble est « en stock faible » à partir de 3 exemplaires ou moins (0 = rupture)
export const LOW_STOCK_THRESHOLD = 3;

const ALL_STATUSES = ["PENDING_PAYMENT", "PAID", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

// Assemble les chiffres du tableau de bord. Les 4 requêtes ne dépendent pas les unes des autres :
// Promise.all les lance en même temps, la page s'affiche plus vite.
export const getDashboard = async () => {
    const [revenue, byStatus, customers, lowStock] = await Promise.all([
        findRevenue(),
        countOrdersByStatus(),
        countCustomers(),
        findLowStock(LOW_STOCK_THRESHOLD),
    ]);

    //[{status: "PAID", count: 2}] → {PENDING_PAYMENT: 0, PAID: 2, …}
    const ordersByStatus = Object.fromEntries(ALL_STATUSES.map((s) => [s, 0]));
    for (const row of byStatus) {
        ordersByStatus[row.status] = Number(row.count);
    }

    return {
        revenue: Number(revenue.revenue), //MySQL renvoie un DECIMAL sous forme de texte
        paid_orders: Number(revenue.paid_orders),
        orders_by_status: ordersByStatus,
        to_ship: ordersByStatus.PAID, //payées mais pas encore expédiées
        customers: Number(customers),
        low_stock_threshold: LOW_STOCK_THRESHOLD,
        low_stock: lowStock,
    };
};
