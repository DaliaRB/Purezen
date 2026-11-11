/* ===== À DIRE À L’ORAL =====
 * Les actions sur les comptes : supprimer le sien (RGPD), et pour l’admin, désactiver ou réactiver un client.
 * Un administrateur ne peut pas se désactiver lui-même : sinon plus personne ne pourrait gérer le site.
 *
 * In English: Account actions: delete my account, and admin activation/deactivation.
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
