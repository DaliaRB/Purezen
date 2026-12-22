/*
 * La commande, dans une transaction. Stock vérifié, prix relus en base, puis paiement Stripe.
 * Si le client abandonne, la commande est annulée et le stock rendu.
 *
 * In English. Creates orders in a transaction, then marks them paid or cancelled from Stripe’s signed webhook.
 */
import {errorBuilder} from "../helper/errorBuilder.js";
import {checkId, checkText} from "../helper/checkUtils.js";
import {withTransactional} from "../helper/transaction.js";
import {lockProduct, decreaseStock, increaseStock} from "../models/productModel.js";
import {
    saveOrder,
    saveOrderItem,
    setOrderSession,
    markOrderPaid,
    lockPendingOrderBySession,
    updateOrderStatus,
    findOrderItems,
    findOrdersByUser,
    findOrderByIdForUser,
    findAllOrders,
    findOrderByIdForAdmin,
} from "../models/orderModel.js";
import {createCheckoutSession} from "./paymentService.js";

// ===========PANIER REÇU DU FRONT=============

// Le front envoie seulement des id et des quantités, jamais de prix.
const checkItems = (items) => {
    if (!Array.isArray(items) || items.length === 0 || items.length > 20) {
        throw errorBuilder("Le panier doit contenir entre 1 et 20 meubles.");
    }
    const quantities = new Map(); //si le même meuble est envoyé 2 fois, on additionne
    for (const item of items) {
        const productId = checkId(item?.product_id, "Identifiant du meuble");
        const quantity = Number(item?.quantity);
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
            throw errorBuilder("Quantité invalide (1 à 10).");
        }
        quantities.set(productId, (quantities.get(productId) || 0) + quantity);
    }
    //trié par id. Deux commandes verrouillent les meubles dans le même ordre, évite un blocage
    return [...quantities]
        .map(([productId, quantity]) => ({productId, quantity}))
        .sort((a, b) => a.productId - b.productId);
};

// ===========CRÉER UNE COMMANDE=============

// Crée la commande dans une transaction. Stock vérifié, prix relus en base, stock baissé.
// Puis on crée la page de paiement Stripe. Si une étape échoue, tout est annulé.
export const createOrder = async (userId, body) => {
    const items = checkItems(body?.items);
    const shippingAddress = checkText(body?.shipping_address, "Adresse de livraison", 255);

    //tout ou rien. Si une étape échoue, stock, Stripe…, rien n'est enregistré
    return withTransactional(async (connection) => {
        const lines = [];
        let total = 0;

        for (const item of items) {
            const product = await lockProduct(connection, item.productId);
            if (!product) {
                throw errorBuilder("Un meuble du panier n'existe plus.", 404);
            }
            if (product.stock < item.quantity) {
                throw errorBuilder(`Stock insuffisant pour « ${product.name} ».`, 409);
            }
            const unitPrice = Number(product.price); //le prix vient de la base
            total += unitPrice * item.quantity;
            lines.push({...item, name: product.name, unitPrice});
        }
        total = Math.round(total * 100) / 100;

        const orderNumber = `PZ-${Date.now()}`;
        const orderId = await saveOrder(connection, {orderNumber, total, shippingAddress, userId});

        for (const line of lines) {
            await saveOrderItem(connection, orderId, line);
            await decreaseStock(connection, line.productId, line.quantity); //stock réservé
        }

        const session = await createCheckoutSession(orderId, lines);
        await setOrderSession(connection, orderId, session.id);

        return {order_id: orderId, order_number: orderNumber, total, checkout_url: session.url};
    });
};

// ===========CE QUE STRIPE NOUS DIT, WEBHOOK=============

// Ce que fait le webhook selon le message de Stripe. Paiement fini → PAID.
// page expirée sans paiement → commande annulée et stock rendu, dans une transaction.
export const handleStripeEvent = async (event) => {
    const session = event.data.object;

    //paiement accepté → la commande passe en PAID
    if (event.type === "checkout.session.completed" && session.payment_status === "paid") {
        await markOrderPaid(session.id, session.payment_intent);
    }

    //page de paiement expirée sans paiement → commande annulée et stock rendu
    if (event.type === "checkout.session.expired") {
        await withTransactional(async (connection) => {
            const order = await lockPendingOrderBySession(connection, session.id);
            if (!order) return; //déjà payée ou déjà annulée. Rien à faire
            const items = await findOrderItems(order.order_id, connection);
            for (const item of items) {
                await increaseStock(connection, item.product_id, item.quantity);
            }
            await updateOrderStatus(order.order_id, "CANCELLED", connection);
        });
    }
};

// ===========LIRE LES COMMANDES=============

// Les commandes du client connecté, l'id vient du cookie.
export const getMyOrders = (userId) => findOrdersByUser(userId);

// Le détail d'une commande du client connecté, avec ses lignes. 404 si elle n'est pas à lui.
export const getMyOrder = async (userId, id) => {
    const orderId = checkId(id, "Identifiant de la commande");
    const order = await findOrderByIdForUser(orderId, userId);
    if (!order) {
        //404 et pas 403. On ne dit même pas que la commande d'un autre existe
        throw errorBuilder("Commande introuvable.", 404);
    }
    const items = await findOrderItems(orderId);
    return {...order, items};
};

// ===========ADMIN=============

const ALL_STATUSES = ["PENDING_PAYMENT", "PAID", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

//liste des commandes pour l'admin, avec deux filtres facultatifs.
// ?status=PAID, liste blanche des statuts, et ?search=PZ-2026, début ou morceau du numéro
export const getAllOrders = async (query = {}) => {
    let status = null;
    if (query.status !== undefined && query.status !== "") {
        if (typeof query.status !== "string" || !ALL_STATUSES.includes(query.status)) {
            throw errorBuilder("Statut inconnu.");
        }
        status = query.status;
    }

    let search = null;
    if (query.search !== undefined && query.search !== "") {
        if (typeof query.search !== "string" || query.search.trim().length > 20) {
            throw errorBuilder("Numéro de commande : 20 caractères maximum.");
        }
        //% et _ sont des jokers pour LIKE. On les neutralise pour chercher le texte tel quel
        const clean = query.search.trim().replace(/[\\%_]/g, "\\$&");
        search = `%${clean}%`;
    }

    return findAllOrders(status, search);
};

//le détail d'une commande pour l'admin. Client, adresse de livraison et lignes
export const getOrderForAdmin = async (id) => {
    const orderId = checkId(id, "Identifiant de la commande");
    const order = await findOrderByIdForAdmin(orderId);
    if (!order) {
        throw errorBuilder("Commande introuvable.", 404);
    }
    const items = await findOrderItems(orderId);
    return {...order, items};
};

const ADMIN_STATUSES = ["SHIPPED", "DELIVERED"];
//le statut obligatoire juste avant. On n'expédie qu'une commande payée, on ne livre qu'une commande expédiée
const PREVIOUS_STATUS = {SHIPPED: "PAID", DELIVERED: "SHIPPED"};

// L'admin change le statut. Seulement SHIPPED ou DELIVERED, liste blanche.
export const changeOrderStatus = async (id, status) => {
    const orderId = checkId(id, "Identifiant de la commande");
    if (!ADMIN_STATUSES.includes(status)) {
        throw errorBuilder("Statut invalide (SHIPPED ou DELIVERED).");
    }
    const order = await findOrderByIdForAdmin(orderId);
    if (!order) {
        throw errorBuilder("Commande introuvable.", 404);
    }
    if (order.status !== PREVIOUS_STATUS[status]) {
        throw errorBuilder("Changement de statut impossible : une commande doit être payée, puis expédiée, puis livrée.", 409);
    }
    await updateOrderStatus(orderId, status);
};
