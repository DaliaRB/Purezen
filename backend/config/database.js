/*
 * La connexion à MySQL, partagée par tous les models.
 * Les identifiants viennent du .env, jamais du code.
 *
 * In English. Creates the shared MySQL connection pool from the .env settings.
 */
import mysql from "mysql2/promise";
const db_config ={
    port:process.env.DB_PORT, //va sur env et conect avec le mysql de docker
    host:process.env.DB_HOST, //local host de mon ordi
    user: process.env.DB_USER, //admin
    password: process.env.DB_PASSWORD, //sur .env
    database: process.env.DB_DATABASE, //purezen
    charset: 'utf8mb4', //accents et émojis
    //la clé publique de mon serveur MySQL, en base64 dans le .env. Le mot de passe est chiffré avec elle
    //un faux serveur ne peut donc pas le lire. mysql2 refuse maintenant une clé qu'il ne connaît pas
    serverPublicKey: process.env.DB_SERVER_PUBLIC_KEY
        ? Buffer.from(process.env.DB_SERVER_PUBLIC_KEY, "base64").toString("utf8")
        : undefined,
}
const db =mysql.createPool(db_config); //cree pool de conexion avec une requete ou plus
export default db; //partage avec les models