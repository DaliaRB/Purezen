/* ===== À DIRE À L'ORAL =====
 * Rôle : crée un POOL de connexions MySQL (mysql2/promise), partagé par tous les models.
 * Pourquoi un pool : quelques connexions restent ouvertes et sont prêtées à chaque requête → plus rapide, plusieurs clients à la fois.
 * Sécurité : aucun identifiant dans le code, tout vient du .env (absent de GitHub) ; compte purezen_api avec 4 droits seulement.
 * charset utf8mb4 : les accents (Entrée, Shokudō) sont bien enregistrés.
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