/*
 * Le controller des comptes : supprimer mon compte, et pour l’admin, voir, désactiver ou réactiver les comptes.
 * L’id de la personne vient du cookie vérifié, jamais du corps de la requête : on ne peut pas supprimer le compte d’un autre.
 *
 * In English: HTTP layer for account deletion and admin account management.
 */
import {sendError} from "../helper/errorHandler.js";
import {changeProfile, changeUserActive, deleteAccount, getProfile, getUsers} from "../services/userService.js";
import {logEvent} from "../services/auditService.js";

export const deleteMe = async (req, res) => {
    try {
        await deleteAccount(req.user.id);
        await logEvent("ACCOUNT_DELETED", {email: req.user.email, ip: req.ip});
        res.clearCookie("token", {httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production"});
        return res.json({message: "Compte supprimé."});
    } catch (err) {
        return sendError(res, err);
    }
};

export const myProfile = async (req, res) => {
    try {
        const profile = await getProfile(req.user.id);
        return res.json(profile);
    } catch (err) {
        return sendError(res, err);
    }
};

export const updateMyProfile = async (req, res) => {
    try {
        const profile = await changeProfile(req.user.id, req.body);
        await logEvent("PROFILE_UPDATED", {email: req.user.email, ip: req.ip});
        return res.json(profile);
    } catch (err) {
        return sendError(res, err);
    }
};

// ===========ADMIN=============

export const getAllUsers = async (req, res) => {
    try {
        const users = await getUsers();
        return res.json(users);
    } catch (err) {
        return sendError(res, err);
    }
};

export const deactivate = async (req, res) => {
    try {
        await changeUserActive(req.user.id, req.params.id, false);
        await logEvent("USER_DEACTIVATED", {
            email: req.user.email,
            ip: req.ip,
            details: {user_id: Number(req.params.id)}
        });
        return res.json({message: "Compte désactivé."});
    } catch (err) {
        return sendError(res, err);
    }
};

export const activate = async (req, res) => {
    try {
        await changeUserActive(req.user.id, req.params.id, true);
        await logEvent("USER_ACTIVATED", {email: req.user.email, ip: req.ip, details: {user_id: Number(req.params.id)}});
        return res.json({message: "Compte réactivé."});
    } catch (err) {
        return sendError(res, err);
    }
};
