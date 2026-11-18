/*
 * Ce middleware répond à la question « qui es-tu ? ». Il se place entre la route et le controller.
 * Je lis le jeton dans le cookie httpOnly, je vérifie sa signature et sa date, puis je revérifie en base que le compte existe et est actif.
 * Le rôle vient de la base, pas du jeton : un compte désactivé ou supprimé est bloqué tout de suite.
 * 401 = pas connecté ; 403 = connecté, mais compte désactivé.
 *
 * In English: Answers “who are you?”: reads the JWT cookie, checks it, then reloads the user from the database.
 */
// (le JavaScript du navigateur ne peut pas le lire → un script pirate ne peut pas le voler)

import jwt from "jsonwebtoken";
import {errorBuilder} from "../helper/errorBuilder.js";
import {findUserById} from "../models/userModel.js";

// « Qui es-tu ? » : placé devant les routes qui demandent d'être connecté.
// 1. lit le cookie « token » ; 2. vérifie la signature et la date du JWT ; 3. relit l'utilisateur en base
// (compte supprimé ou désactivé depuis ? → refusé) ; 4. range ses infos dans req.user pour la suite.
// Pas de cookie ou jeton faux → 401. Ensuite, next() passe la main au middleware ou au controller suivant.
export const authenticate = async (req, res, next) => {
    try {
        const token =req.cookies?.token;
        if (!token) {
            throw errorBuilder("Vous devez être connecté.",401);
        }
        //vérifie la signature et la date d'expiration, sinon jwt lance une erreur
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        //on revérifie en base : le compte a pu être supprimé ou désactivé depuis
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

        next(); //next() : passe la main au middleware ou au controller suivant.
    } catch (err) {
        if (err.expected){
            return res.status(err.statusCode).json({error: err.message});
        }
        return res.status(401).json({error: "Session invalide ou expirée."});
    }
};