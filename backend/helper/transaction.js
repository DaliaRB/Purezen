/*
 * La transaction : tout réussit ensemble, ou rien n’est enregistré.
 *
 * In English: Runs several queries as one transaction: commit if all succeed, rollback otherwise.
 */
import db from "../config/database.js";

// Lance les requêtes dans une transaction avec une seule connexion.
// Si une étape échoue, rollback annule tout, puis la connexion est rendue.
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
