/* ===== À DIRE À L’ORAL =====
 * La transaction de mon formateur : tout ce qui est dans callback réussit ensemble, ou rien n’est enregistré.
 * Si une étape échoue, je fais un rollback ; et quoi qu’il arrive, la connexion est rendue au pool (finally).
 * Je m’en sers pour la commande : la commande, ses lignes et le stock changent en même temps.
 *
 * In English: Runs several queries as one transaction: commit if all succeed, rollback otherwise.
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
