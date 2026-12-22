/*
 * Ce middleware vérifie qui est connecté, grâce au jeton du cookie.
 * Il relit le compte en base. Un compte désactivé ou supprimé est bloqué.
 *
 * In English. Answers “who are you?”. Reads the JWT cookie, checks it, then reloads the user from the database.
 */

import jwt from "jsonwebtoken";
import {errorBuilder} from "../helper/errorBuilder.js";
import {findUserById} from "../models/userModel.js";

// Lit le jeton dans le cookie, vérifie sa signature, puis relit le compte en base.
// Sans jeton valide, la réponse est 401.
export const authenticate = async (req, res, next) => {
    try {
        const token =req.cookies?.token;
        if (!token) {
            throw errorBuilder("Vous devez être connecté.",401);
        }
        //vérifie la signature et la date d'expiration, sinon jwt lance une erreur
        const decoded = jwt.verify(token, process.env.JWT_SECRET, {algorithms: ["HS256"]});

        //on revérifie en base. Le compte a pu être supprimé ou désactivé depuis
        const user = await findUserById(decoded.id);

        if (!user){
            throw  errorBuilder("Vous devez être connecté.",401);
        }

        if (!user.is_active) {
            throw errorBuilder("Compte désactivé.", 403);
        }
        req.user = {
            id: user.user_id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            role: user.role, //le rôle vient de la base, pas du jeton
            email_verified: Boolean(user.email_verified), //adresse confirmée par e-mail ?
        };

        next(); //next(). Passe la main au middleware ou au controller suivant.
    } catch (err) {
        if (err.expected){
            return res.status(err.statusCode).json({error: err.message});
        }
        return res.status(401).json({error: "Session invalide ou expirée."});
    }
};

// Sur les routes publiques du catalogue. Reconnaît un admin connecté, sans jamais bloquer.
// req.isAdmin vaut true seulement si le jeton est valide et que le compte actif est ADMIN.
export const identifyAdmin = async (req, res, next) => {
    req.isAdmin = false;
    try {
        const token = req.cookies?.token;
        if (token) {
            const decoded = jwt.verify(token, process.env.JWT_SECRET, {algorithms: ["HS256"]});
            const user = await findUserById(decoded.id);
            req.isAdmin = Boolean(user && user.is_active && user.role === "ADMIN");
        }
    } catch {
        req.isAdmin = false; //jeton faux ou expiré. On continue comme un visiteur
    }
    next();
};
