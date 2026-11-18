/*
 * Le controller des commandes : passer commande, voir mes commandes, et pour l’admin, toutes les commandes et leur statut.
 * Le client reçoit l’adresse de la page Stripe et y est redirigé par le front.
 *
 * In English: HTTP layer for orders: create, list mine, and admin status updates.
 */
import {sendError} from "../helper/errorHandler.js";
import {
    createOrder,
    getMyOrders,
    getMyOrder,
    getAllOrders,
    getOrderForAdmin,
    changeOrderStatus,
} from "../services/orderService.js";
import {logEvent} from "../services/auditService.js";

//req.user.id vient du cookie (authenticate), jamais du corps de la requête
export const addOrder = async (req, res) => {
    try {
        const order = await createOrder(req.user.id, req.body);
        return res.status(201).json(order); //le front redirige vers order.checkout_url (Stripe)
    } catch (err) {
        return sendError(res, err);
    }
};

// GET /api/v1/orders/me : la liste « Mes commandes ». L'id du client vient du cookie (req.user), jamais de l'URL.
export const myOrders = async (req, res) => {
    try {
        const orders = await getMyOrders(req.user.id);
        return res.json(orders);
    } catch (err) {
        return sendError(res, err);
    }
};

// GET /api/v1/orders/:id : le détail d'une de MES commandes. La commande d'un autre client répond 404.
export const myOrder = async (req, res) => {
    try {
        const order = await getMyOrder(req.user.id, req.params.id);
        return res.json(order);
    } catch (err) {
        return sendError(res, err);
    }
};

// ===========ADMIN=============

// GET /api/v1/admin/orders : toutes les commandes pour l'admin, avec les filtres facultatifs ?status et ?search.
export const allOrders = async (req, res) => {
    try {
        const orders = await getAllOrders(req.query); //filtres facultatifs : ?status=…&search=…
        return res.json(orders);
    } catch (err) {
        return sendError(res, err);
    }
};

// GET /api/v1/admin/orders/:id : le bouton « Détail » de l'admin (client, adresse, articles).
export const adminOrder = async (req, res) => {
    try {
        const order = await getOrderForAdmin(req.params.id);
        return res.json(order);
    } catch (err) {
        return sendError(res, err);
    }
};

// PATCH /api/v1/admin/orders/:id/status : « Marquer expédiée » ou « Marquer livrée ».
// Le service n'accepte que SHIPPED ou DELIVERED : l'admin ne peut pas marquer « payée » une commande à la main.
export const updateStatus = async (req, res) => {
    try {
        await changeOrderStatus(req.params.id, req.body?.status);
        logEvent("ORDER_STATUS_CHANGED", {email: req.user.email, ip: req.ip, details: {order_id: Number(req.params.id), status: req.body.status}});
        return res.json({message: "Statut mis à jour."});
    } catch (err) {
        return sendError(res, err);
    }
};

/* En résumé : l’id du client vient toujours du cookie, et l’admin ne peut mettre que les statuts prévus. */
