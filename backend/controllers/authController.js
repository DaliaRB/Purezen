/*
 * Le controller de l’inscription et de la connexion.
 * Je range le jeton dans un cookie httpOnly et SameSite=Strict : le JavaScript du navigateur ne peut pas le lire, et un autre site ne peut pas l’envoyer.
 * Le jeton n’apparaît jamais dans le JSON de la réponse. À la déconnexion, j’efface le cookie.
 *
 * In English: HTTP layer for register, login, logout and “who am I”, with an httpOnly cookie.
 */
import {sendError} from "../helper/errorHandler.js";
import {confirmEmail, loginUser, registerUser, startEmailVerification} from "../services/authService.js";
import {logEvent} from "../services/auditService.js";

//options du cookie de connexion
const COOKIE_OPTIONS = {
    httpOnly: true, //illisible en JavaScript (protège du vol par XSS)
    sameSite: "strict", //pas envoyé depuis un autre site (protège du CSRF)
    secure: process.env.NODE_ENV === "production", //seulement en HTTPS une fois en ligne
    maxAge: 24 * 60 * 60 * 1000, //1 jour, comme le jeton
};

// POST /api/v1/auth/register : créer un compte.
// 1. authService.registerUser vérifie tout, hache le mot de passe et envoie l'e-mail de confirmation.
// 2. On note l'inscription dans le journal, puis on pose le cookie de connexion (httpOnly) : la personne est connectée.
// Le jeton n'est JAMAIS dans le JSON : seulement dans le cookie, que le JavaScript ne peut pas lire.
export const register = async (req, res) => {
    try {
        const result = await registerUser(req.body);
        logEvent("REGISTER", {email: result.user.email, ip: req.ip}); //pas de await : le journal ne ralentit pas la réponse
        res.cookie("token", result.token, COOKIE_OPTIONS);
        return res.status(201).json({message: "Compte créé. Un e-mail de confirmation vous a été envoyé.", user: result.user});
    } catch (err) {
        return sendError(res, err);
    }
};

// POST /api/v1/auth/login : se connecter.
// Si c'est bon : journal « LOGIN_SUCCESS » et cookie. Si c'est raté (401 ou 403) : journal « LOGIN_FAILED »,
// utile pour repérer quelqu'un qui essaie des mots de passe (force brute). Le message reste neutre.
export const login = async (req, res) => {
    try {
        const result = await loginUser(req.body);
        logEvent("LOGIN_SUCCESS", {email: result.user.email, ip: req.ip});
        res.cookie("token", result.token, COOKIE_OPTIONS);
        return res.json({message: "Connexion réussie.", user: result.user});
    } catch (err) {
        if (err.statusCode === 401 || err.statusCode === 403) {
            const email = typeof req.body?.email === "string" ? req.body.email.slice(0, 255) : null;
            logEvent("LOGIN_FAILED", {email, ip: req.ip}); //trace des tentatives (force brute)
        }
        return sendError(res, err);
    }
};

// POST /api/v1/auth/logout : se déconnecter = effacer le cookie (avec les mêmes options qu'à la création,
// sinon le navigateur ne le reconnaît pas et ne l'efface pas).
export const logout = (req, res) => {
    res.clearCookie("token", COOKIE_OPTIONS);
    return res.json({message: "Déconnexion réussie."});
};

//le client ouvre le lien reçu : la page /confirmer-email envoie le jeton ici (POST : l'action modifie le compte)
export const verifyEmail = async (req, res) => {
    try {
        const {email} = await confirmEmail(req.body?.token);
        await logEvent("EMAIL_VERIFIED", {email, ip: req.ip});
        return res.json({message: "Adresse e-mail confirmée. Vous pouvez commander."});
    } catch (err) {
        return sendError(res, err);
    }
};

//« Renvoyer l'e-mail » : un nouveau lien remplace l'ancien
export const resendVerification = async (req, res) => {
    try {
        if (req.user.email_verified) {
            return res.status(400).json({error: "Votre adresse est déjà confirmée."});
        }
        const sent = await startEmailVerification(req.user);
        if (!sent) {
            return res.status(503).json({error: "L'e-mail n'a pas pu être envoyé. Réessayez dans quelques minutes."});
        }
        return res.json({message: "Un nouvel e-mail de confirmation vous a été envoyé."});
    } catch (err) {
        return sendError(res, err);
    }
};

//le front appelle /auth/me au chargement pour savoir qui est connecté
export const me = (req, res) => {
    return res.json({user: req.user});
};
