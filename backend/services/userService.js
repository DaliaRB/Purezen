/* ===== Rappel =====
 * supprimer son compte (RGPD) et, pour l'admin, désactiver ou réactiver un compte.
 * Suppression : la base met user_id à NULL dans les commandes
 * (ON DELETE SET NULL) → commandes gardées pour la comptabilité, anonymisées.
 * Un admin ne peut pas se désactiver lui-même (sinon plus personne ne pourrait administrer).
 * ===== */
import {errorBuilder} from "../helper/errorBuilder.js";
import {checkId} from "../helper/checkUtils.js";
import {deleteUserById, findAllUsers, setUserActive} from "../models/userModel.js";

//RGPD : le client supprime son compte ; ses commandes restent mais ne sont plus liées à lui
export const deleteAccount = async (userId) => {
    const deleted = await deleteUserById(userId);
    if (!deleted) {
        throw errorBuilder("Compte introuvable.", 404);
    }
};

export const getUsers = () => findAllUsers();

//admin : désactiver ou réactiver un compte (on ne se désactive pas soi-même)
export const changeUserActive = async (adminId, id, isActive) => {
    const userId = checkId(id, "Identifiant du compte");
    if (userId === adminId) {
        throw errorBuilder("Vous ne pouvez pas modifier votre propre compte.");
    }
    const updated = await setUserActive(userId, isActive);
    if (!updated) {
        throw errorBuilder("Compte introuvable.", 404);
    }
};
