/* ===== Rappel =====
 * fabrique le jeton JWT (JSON Web Token) signé avec JWT_SECRET, valable 1 jour.
 * Le jeton contient seulement l'id et le rôle ; il est SIGNÉ (pas chiffré) :
 * si quelqu'un le modifie, la signature ne correspond plus.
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