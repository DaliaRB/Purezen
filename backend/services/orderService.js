/* ===== Rappel =====
 * Rôle : créer une commande, lire les commandes, et traiter les messages de Stripe (webhook).
 * Le front envoie seulement des id et des quantités, JAMAIS de prix : le total est recalculé avec les prix de la base.
 * Transaction : on verrouille chaque meuble (FOR UPDATE), on vérifie le stock, on enregistre commande + lignes, on réserve le stock, on crée la page Stripe. Si une étape échoue → rollback.
 * Meubles triés par id : deux commandes verrouillent dans le même ordre → pas de blocage mutuel (deadlock).
 * Webhook : paiement accepté → PAID ; page de paiement expirée → CANCELLED et stock rendu.
 * 404 (et pas 403) pour la commande d'un autre : on ne dit même pas qu'elle existe.
 * ===== */
//les commandes : créer (transaction + Stripe), lire, et ce que fait le webhook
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
} from "../models/orderModel.js";
import {createCheckoutSession} from "./paymentService.js";

// ===========PANIER REÇU DU FRONT=============

//le front envoie seulement des id et des quantités, JAMAIS de prix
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
    //trié par id : deux commandes verrouillent les meubles dans le même ordre (évite un blocage)
    return [...quantities]
        .map(([productId, quantity]) => ({productId, quantity}))
        .sort((a, b) => a.productId - b.productId);
};

// ===========CRÉER UNE COMMANDE=============

export const createOrder = async (userId, body) => {
    const items = checkItems(body?.items);
    const shippingAddress = checkText(body?.shipping_address, "Adresse de livraison", 255);

    //tout ou rien : si une étape échoue (stock, Stripe…), rien n'est enregistré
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

// ===========CE QUE STRIPE NOUS DIT (WEBHOOK)=============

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
            if (!order) return; //déjà payée ou déjà annulée : rien à faire
            const items = await findOrderItems(order.order_id, connection);
            for (const item of items) {
                await increaseStock(connection, item.product_id, item.quantity);
            }
            await updateOrderStatus(order.order_id, "CANCELLED", connection);
        });
    }
};

// ===========LIRE LES COMMANDES=============

export const getMyOrders = (userId) => findOrdersByUser(userId);

export const getMyOrder = async (userId, id) => {
    const orderId = checkId(id, "Identifiant de la commande");
    const order = await findOrderByIdForUser(orderId, userId);
    if (!order) {
        //404 et pas 403 : on ne dit même pas que la commande d'un autre existe
        throw errorBuilder("Commande introuvable.", 404);
    }
    const items = await findOrderItems(orderId);
    return {...order, items};
};

// ===========ADMIN=============

export const getAllOrders = () => findAllOrders();

const ADMIN_STATUSES = ["SHIPPED", "DELIVERED"];

export const changeOrderStatus = async (id, status) => {
    const orderId = checkId(id, "Identifiant de la commande");
    if (!ADMIN_STATUSES.includes(status)) {
        throw errorBuilder("Statut invalide (SHIPPED ou DELIVERED).");
    }
    const updated = await updateOrderStatus(orderId, status);
    if (!updated) {
        throw errorBuilder("Commande introuvable.", 404);
    }
};
