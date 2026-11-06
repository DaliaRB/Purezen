//accès NoSQL : la collection audit_logs de MongoDB
import {getMongoDb} from "../config/mongo.js";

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
