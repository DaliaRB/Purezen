/*
 * Les requêtes de la newsletter : une seule table, newsletter_subscribers, sans lien avec les comptes clients
 * (un simple visiteur peut s'abonner). Chaque fonction envoie une requête préparée et renvoie le résultat brut ;
 * les règles (double consentement, messages neutres) sont dans le service.
 *
 * In English: SQL access for newsletter subscribers.
 */
import db from "../config/database.js";
import {
    FIND_SUBSCRIBER_BY_EMAIL,
    INSERT_SUBSCRIBER,
    RENEW_SUBSCRIBER_CONFIRMATION,
    CONFIRM_SUBSCRIBER,
    DELETE_SUBSCRIBER_BY_UNSUBSCRIBE,
    COUNT_SUBSCRIBERS,
    FIND_CONFIRMED_SUBSCRIBERS,
    SET_UNSUBSCRIBE_TOKEN,
} from "../constants/dbConstants.js";

export const findSubscriberByEmail = async (email) => {
    const [rows] = await db.query(FIND_SUBSCRIBER_BY_EMAIL, [email]);
    return rows[0];
};

export const insertSubscriber = async (email, confirmHash, unsubscribeHash) => {
    await db.query(INSERT_SUBSCRIBER, [email, confirmHash, unsubscribeHash]);
};

export const renewConfirmation = async (subscriberId, confirmHash) => {
    await db.query(RENEW_SUBSCRIBER_CONFIRMATION, [confirmHash, subscriberId]);
};

//renvoie true si une ligne a été confirmée (lien valable), false sinon
export const confirmSubscriber = async (confirmHash) => {
    const [result] = await db.query(CONFIRM_SUBSCRIBER, [confirmHash]);
    return result.affectedRows > 0;
};

export const deleteSubscriber = async (unsubscribeHash) => {
    const [result] = await db.query(DELETE_SUBSCRIBER_BY_UNSUBSCRIBE, [unsubscribeHash]);
    return result.affectedRows > 0;
};

export const countSubscribers = async () => {
    const [rows] = await db.query(COUNT_SUBSCRIBERS);
    return rows; //[{status: "CONFIRMED", count: 3}, …]
};

export const findConfirmedSubscribers = async () => {
    const [rows] = await db.query(FIND_CONFIRMED_SUBSCRIBERS);
    return rows;
};

export const setUnsubscribeToken = async (subscriberId, unsubscribeHash) => {
    await db.query(SET_UNSUBSCRIBE_TOKEN, [unsubscribeHash, subscriberId]);
};
