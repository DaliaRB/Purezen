/* ===== À DIRE À L'ORAL =====
 * Rôle : ouvre UNE connexion à MongoDB au premier besoin, puis la réutilise.
 * serverSelectionTimeoutMS: 2000 → si MongoDB est arrêté, on abandonne vite au lieu de bloquer 30 s.
 * La base vient de MONGO_URI (purezen_audit), avec le compte purezen_logs (lecture/écriture sur cette base seulement).
 * ===== */
//connexion à MongoDB (journal d'audit), ouverte une seule fois puis réutilisée
import {MongoClient} from "mongodb";

let db = null;

export const getMongoDb = async () => {
    if (db) return db;
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI manquante dans le .env");
    }
    //2 secondes maximum pour trouver le serveur : si MongoDB est arrêté, on n'attend pas 30 s
    const client = new MongoClient(process.env.MONGO_URI, {serverSelectionTimeoutMS: 2000});
    await client.connect();
    db = client.db(); //la base est celle écrite dans MONGO_URI (purezen_audit)
    return db;
};
