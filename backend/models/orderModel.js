/*
 * Le model des commandes : enregistrer la commande et ses lignes, retrouver les commandes, changer un statut.
 * Une commande d’un client est toujours cherchée avec SON id : impossible de voir celle d’un autre.
 *
 * In English: Reads and writes orders and their lines in MySQL.
 */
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
    FIND_ORDERS_FILTERED,
    FIND_ORDER_BY_ID_FOR_ADMIN,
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

//status et search valent null quand le filtre n'est pas utilisé (chaque valeur est envoyée deux fois : voir la requête)
export const findAllOrders = async (status = null, search = null) => {
    const [results] = await db.query(FIND_ORDERS_FILTERED, [status, status, search, search]);
    return results;
};

export const findOrderByIdForAdmin = async (orderId) => {
    const [results] = await db.query(FIND_ORDER_BY_ID_FOR_ADMIN, [orderId]);
    return results[0];
};

/* En résumé : la commande et ses lignes sont écrites dans la transaction, et chaque lecture est filtrée par client. */
