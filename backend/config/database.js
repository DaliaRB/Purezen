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