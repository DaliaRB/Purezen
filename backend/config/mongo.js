/*
 * La connexion à MongoDB, ouverte une seule fois puis réutilisée.
 * Si MongoDB est arrêté, le site continue de marcher.
 *
 * In English: Opens a single, reused connection to the MongoDB audit database.
 */
import {MongoClient} from "mongodb";

let db = null;

// Donne la connexion à MongoDB, ouverte la première fois puis réutilisée.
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
