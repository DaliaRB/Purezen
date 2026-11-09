/* ====Rappel =====
 * Couche MODEL des commandes. Les écritures de la commande reçoivent la connexion de la transaction.
 * MARK_ORDER_PAID ne change qu'une commande encore PENDING_PAYMENT : recevoir 2 fois le même message Stripe ne fait rien de plus.
 * FIND_ORDER_BY_ID_FOR_USER filtre sur user_id : un client ne lit jamais la commande d'un autre.
 * ===== */
//les commandes : les écritures reçoivent la connexion de la transaction
import db from "../config/database.js";
import {
    INSERT_ORDER,
    INSERT_ORDER_ITEM,
    UPDATE_ORDER_SESSION,
    MARK_ORDER_PAID,
    LOCK_PENDING_ORDER_BY_SESSION,
    UPDATE_ORDER_STATUS,
    FIND_ORDER_ITEMS,
    FIND_ORDERS_BY_USER,
    FIND_ORDER_BY_ID_FOR_USER,
    FIND_ALL_ORDERS,
} from "../constants/dbConstants.js";

export const saveOrder = async (connection, {orderNumber, total, shippingAddress, userId}) => {
    const [result] = await connection.query(INSERT_ORDER, [orderNumber, total, shippingAddress, userId]);
    return result.insertId;
};

export const saveOrderItem = async (connection, orderId, {productId, quantity, unitPrice}) => {
    await connection.query(INSERT_ORDER_ITEM, [orderId, productId, quantity, unitPrice]);
};

export const setOrderSession = async (connection, orderId, sessionId) => {
    await connection.query(UPDATE_ORDER_SESSION, [sessionId, orderId]);
};

export const markOrderPaid = async (sessionId, paymentIntentId) => {
    const [result] = await db.query(MARK_ORDER_PAID, [paymentIntentId, sessionId]);
    return result.affectedRows > 0;
};

export const lockPendingOrderBySession = async (connection, sessionId) => {
    const [results] = await connection.query(LOCK_PENDING_ORDER_BY_SESSION, [sessionId]);
    return results[0];
};

//connection = db par défaut ; dans une transaction on passe la connexion
export const updateOrderStatus = async (orderId, status, connection = db) => {
    const [result] = await connection.query(UPDATE_ORDER_STATUS, [status, orderId]);
    return result.affectedRows > 0;
};

export const findOrderItems = async (orderId, connection = db) => {
    const [results] = await connection.query(FIND_ORDER_ITEMS, [orderId]);
    return results;
};

export const findOrdersByUser = async (userId) => {
    const [results] = await db.query(FIND_ORDERS_BY_USER, [userId]);
    return results;
};

export const findOrderByIdForUser = async (orderId, userId) => {
    const [results] = await db.query(FIND_ORDER_BY_ID_FOR_USER, [orderId, userId]);
    return results[0];
};

export const findAllOrders = async () => {
    const [results] = await db.query(FIND_ALL_ORDERS);
    return results;
};
