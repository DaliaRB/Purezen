/* ===== Rappel =====
 * exécute plusieurs requêtes en TRANSACTION
 * beginTransaction → si tout réussit : commit (tout est enregistré) ; si une étape échoue : rollback (rien n'est enregistré).
 * finally : la connexion est toujours rendue au pool.
 * Exemple : la commande (commande + lignes + stock) est tout ou rien.
 * ===== */
//comme le prof : tout ce qui est dans callback réussit ensemble (commit) ou est annulé ensemble (rollback)
import db from "../config/database.js";

export const withTransactional = async (callback) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const result = await callback(connection);

        await connection.commit();
        return result;

    } catch (err) {
        await connection.rollback();
        throw err;
    } finally {
        connection.release(); //on rend la connexion au pool
    }
};
