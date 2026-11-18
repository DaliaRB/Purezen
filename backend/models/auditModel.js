/*
 * Ici, je parle à MongoDB, ma base NoSQL : j’écris un événement et je lis les derniers.
 * Pas de table ni de colonnes fixes : chaque événement est un document JSON dans la collection audit_logs.
 * projection {_id: 0} : je ne renvoie pas l’identifiant interne de MongoDB.
 *
 * In English: Writes and reads security events in the MongoDB audit_logs collection.
 */
//accès NoSQL : la collection audit_logs de MongoDB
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
