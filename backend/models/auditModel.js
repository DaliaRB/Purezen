/*
 * Les accès à MongoDB pour le journal : écrire un événement et lire les derniers.
 *
 * In English: Writes and reads security events in the MongoDB audit_logs collection.
 */
import {getMongoDb} from "../config/mongo.js";

// Écrit un événement du journal dans la collection audit_logs de MongoDB (un document JSON).
export const insertAuditLog = async (log) => {
    const db = await getMongoDb();
    await db.collection("audit_logs").insertOne(log);
};

//les derniers événements, du plus récent au plus ancien (type facultatif)
export const findLastAuditLogs = async (limit, type) => {
    const db = await getMongoDb();
    const filter = type ? {type} : {};
    return db.collection("audit_logs")
        .find(filter, {projection: {_id: 0}})
        .sort({created_at: -1})
        .limit(limit)
        .toArray();
};
