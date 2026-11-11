/* ===== À DIRE À L’ORAL =====
 * Je fabrique le jeton JWT, signé avec mon secret du .env et valable un jour.
 * Il ne contient que l’id et le rôle. Il est SIGNÉ, pas chiffré : si quelqu’un le modifie, la signature ne correspond plus.
 *
 * In English: Creates the signed JWT (id and role only), valid for one day.
 * ===== */
// un jeton JWT signé avec le secret du .env
import jwt from 'jsonwebtoken';

export const generateToken=(user) =>{
    return jwt.sign({
        id: user.user_id,
        role: user.role,
    },
        process.env.JWT_SECRET,
    {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d"
    }
    );
};