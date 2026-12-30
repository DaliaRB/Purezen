/*
 * Crée le jeton JWT de connexion, signé avec le secret du .env.
 *
 * In English. Creates the signed JWT, id and role only, valid for one day.
 */
import jwt from 'jsonwebtoken';

// Crée le jeton JWT avec l’id et le rôle, valable un jour.
// authMiddleware relit quand même le compte en base à chaque requête.
export const generateToken=(user) =>{
    return jwt.sign({
        id: user.user_id,
        role: user.role,
    },
        process.env.JWT_SECRET,
    {
        algorithm: "HS256", //le seul algorithme accepté par authMiddleware
        expiresIn: process.env.JWT_EXPIRES_IN || "1d"
    }
    );
};