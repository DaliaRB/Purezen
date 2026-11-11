/* ===== À DIRE À L’ORAL =====
 * Le controller de l’inscription et de la connexion.
 * Je range le jeton dans un cookie httpOnly et SameSite=Strict : le JavaScript du navigateur ne peut pas le lire, et un autre site ne peut pas l’envoyer.
 * Le jeton n’apparaît jamais dans le JSON de la réponse. À la déconnexion, j’efface le cookie.
 *
 * In English: HTTP layer for register, login, logout and “who am I”, with an httpOnly cookie.
 * ===== */
import {sendError} from "../helper/errorHandler.js";
import {loginUser, registerUser} from "../services/authService.js";
import {logEvent} from "../services/auditService.js";

//options du cookie de connexion
const COOKIE_OPTIONS = {
    httpOnly: true, //illisible en JavaScript (protège du vol par XSS)
    sameSite: "strict", //pas envoyé depuis un autre site (protège du CSRF)
    secure: process.env.NODE_ENV === "production", //seulement en HTTPS une fois en ligne
    maxAge: 24 * 60 * 60 * 1000, //1 jour, comme le jeton
};

export const register = async (req, res) => {
    try {
        const result = await registerUser(req.body);
        logEvent("REGISTER", {email: result.user.email, ip: req.ip}); //pas de await : le journal ne ralentit pas la réponse
        res.cookie("token", result.token, COOKIE_OPTIONS);
        return res.status(201).json({message: "Compte créé.", user: result.user});
    } catch (err) {
        return sendError(res, err);
    }
};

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

export const logout = (req, res) => {
    res.clearCookie("token", COOKIE_OPTIONS);
    return res.json({message: "Déconnexion réussie."});
};

//le front appelle /auth/me au chargement pour savoir qui est connecté
export const me = (req, res) => {
    return res.json({user: req.user});
};
