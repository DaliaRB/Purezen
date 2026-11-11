/* ===== À DIRE À L’ORAL =====
 * J’ouvre ici un « pool » de connexions MySQL que tous les models partagent.
 * Quelques connexions restent ouvertes et sont prêtées à chaque requête : c’est plus rapide que d’en ouvrir une à chaque fois.
 * Aucun identifiant n’est écrit dans le code : tout vient du .env, qui n’est jamais envoyé sur GitHub.
 * utf8mb4 : pour que les accents (Entrée, Shokudō) soient bien enregistrés.
 *
 * In English: Creates the shared MySQL connection pool from the .env settings.
 * ===== */
//connecte API avec pool mysql, groupe de connexion
import mysql from "mysql2/promise";
const db_config ={
    port:process.env.DB_PORT, //va sur env et conect avec le mysql de docker
    host:process.env.DB_HOST, //local host de mon ordi
    user: process.env.DB_USER, //admin
    password: process.env.DB_PASSWORD, //sur .env
    database: process.env.DB_DATABASE, //purezen
    charset: 'utf8mb4' //accents et émojis
}
const db =mysql.createPool(db_config); //cree pool de conexion avec une requete ou plus
export default db; //partage avec les models