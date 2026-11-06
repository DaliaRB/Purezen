// (comme schema.sql pour MySQL)
// crée la base purezen_audit et un compte réservé à l'API,
// avec seulement le droit de lire et d'écrire dedans
const audit = db.getSiblingDB("purezen_audit");

audit.createUser({
    user: "purezen_logs",
    pwd: process.env.MONGO_APP_PASSWORD, //mot de passe lu dans le .env, jamais écrit ici
    roles: [{role: "readWrite", db: "purezen_audit"}],
});

audit.createCollection("audit_logs");
//index : on lit toujours les derniers événements en premier
audit.audit_logs.createIndex({created_at: -1});


