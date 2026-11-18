/*
 * Je me connecte à MongoDB une seule fois, au premier besoin, puis je réutilise la connexion.
 * Si MongoDB est arrêté, j’abandonne au bout de 2 secondes au lieu de bloquer le site.
 * Le compte utilisé ne peut lire et écrire que dans la base du journal (purezen_audit).
 *
 * In English: Opens a single, reused connection to the MongoDB audit database.
 */
//connexion à MongoDB (journal d'audit), ouverte une seule fois puis réutilisée
import {MongoClient} from "mongodb";

let db = null;

// Donne la connexion à MongoDB (la base du journal). Elle est ouverte une seule fois, à la première demande,
// puis réutilisée : ouvrir une connexion à chaque événement serait lent.
// Qui l'appelle ? auditModel.js, chaque fois qu'il faut écrire ou lire le journal.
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
