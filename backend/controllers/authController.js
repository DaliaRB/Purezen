/* ===== Rappel =====
 * Rôle : inscription, connexion, déconnexion, /auth/me.
 * httpOnly : le JavaScript du navigateur ne peut pas lire le cookie → un script pirate (XSS) ne peut pas voler la session.
 * sameSite strict : le cookie n'est pas envoyé depuis un autre site (protection CSRF). secure : HTTPS seulement en production.
 * Les connexions réussies et ratées sont notées dans le journal (détection de force brute).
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
