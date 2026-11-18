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

// Crée la ligne de la commande (statut PENDING_PAYMENT). Reçoit la connexion de la transaction : voir transaction.js.
export const saveOrder = async (connection, {orderNumber, total, shippingAddress, userId}) => {
    const [result] = await connection.query(INSERT_ORDER, [orderNumber, total, shippingAddress, userId]);
    return result.insertId;
};

// Crée une ligne de commande (un meuble, sa quantité, son prix AU MOMENT de l'achat).
export const saveOrderItem = async (connection, orderId, {productId, quantity, unitPrice}) => {
    await connection.query(INSERT_ORDER_ITEM, [orderId, productId, quantity, unitPrice]);
};

// Range l'identifiant de la page de paiement Stripe dans la commande : le webhook la retrouvera grâce à lui.
export const setOrderSession = async (connection, orderId, sessionId) => {
    await connection.query(UPDATE_ORDER_SESSION, [sessionId, orderId]);
};

// Le webhook : la commande passe en PAID (seulement si elle était encore en attente : un message reçu
// deux fois ne change rien). Renvoie true si une ligne a changé.
export const markOrderPaid = async (sessionId, paymentIntentId) => {
    const [result] = await db.query(MARK_ORDER_PAID, [paymentIntentId, sessionId]);
    return result.affectedRows > 0;
};

// Page de paiement expirée : on verrouille (FOR UPDATE) la commande encore en attente, pour rendre le stock
// sans qu'un paiement arrive au même moment.
export const lockPendingOrderBySession = async (connection, sessionId) => {
    const [results] = await connection.query(LOCK_PENDING_ORDER_BY_SESSION, [sessionId]);
    return results[0];
};

//connection = db par défaut ; dans une transaction on passe la connexion
export const updateOrderStatus = async (orderId, status, connection = db) => {
    const [result] = await connection.query(UPDATE_ORDER_STATUS, [status, orderId]);
    return result.affectedRows > 0;
};

// Les lignes d'une commande avec le nom des meubles (jointure avec products).
export const findOrderItems = async (orderId, connection = db) => {
    const [results] = await connection.query(FIND_ORDER_ITEMS, [orderId]);
    return results;
};

// Les commandes d'UN client (WHERE user_id = ?), les plus récentes d'abord.
export const findOrdersByUser = async (userId) => {
    const [results] = await db.query(FIND_ORDERS_BY_USER, [userId]);
    return results;
};

// Une commande seulement si elle appartient à ce client (AND user_id = ?) : sinon rien, et le service répond 404.
export const findOrderByIdForUser = async (orderId, userId) => {
    const [results] = await db.query(FIND_ORDER_BY_ID_FOR_USER, [orderId, userId]);
    return results[0];
};

//status et search valent null quand le filtre n'est pas utilisé (chaque valeur est envoyée deux fois : voir la requête)
export const findAllOrders = async (status = null, search = null) => {
    const [results] = await db.query(FIND_ORDERS_FILTERED, [status, status, search, search]);
    return results;
};

// Une commande pour l'admin, avec le nom et l'e-mail du client (LEFT JOIN : le compte a pu être supprimé).
export const findOrderByIdForAdmin = async (orderId) => {
    const [results] = await db.query(FIND_ORDER_BY_ID_FOR_ADMIN, [orderId]);
    return results[0];
};

/* En résumé : la commande et ses lignes sont écrites dans la transaction, et chaque lecture est filtrée par client. */
