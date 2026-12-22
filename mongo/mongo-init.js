/*
 * Lancé UNE seule fois par Docker, au tout premier démarrage de MongoDB, comme schema.sql pour MySQL.
 * Crée le compte purezen_logs avec le rôle readWrite sur purezen_audit SEULEMENT, moindre privilège.
 * Le mot de passe vient du .env, process.env.MONGO_APP_PASSWORD, il n'est jamais écrit dans le code.
 * Index sur created_at. La lecture « les derniers événements d'abord » reste rapide.
 */
// comme schema.sql pour MySQL
// crée la base purezen_audit et un compte réservé à l'API,
// avec seulement le droit de lire et d'écrire dedans
const audit = db.getSiblingDB("purezen_audit");

audit.createUser({
    user: "purezen_logs",
    pwd: process.env.MONGO_APP_PASSWORD, //mot de passe lu dans le .env, jamais écrit ici
    roles: [{role: "readWrite", db: "purezen_audit"}],
});

audit.createCollection("audit_logs");
//index. On lit toujours les derniers événements en premier
//et MongoDB efface tout seul un événement après 6 mois, RGPD, on ne garde pas les adresses IP pour toujours
audit.audit_logs.createIndex({created_at: -1}, {expireAfterSeconds: 180 * 24 * 60 * 60});


