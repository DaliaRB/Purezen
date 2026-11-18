/*
 * Les actions sur les comptes : supprimer le sien (RGPD), et pour l’admin, désactiver ou réactiver un client.
 * Un administrateur ne peut pas se désactiver lui-même : sinon plus personne ne pourrait gérer le site.
 *
 * In English: Account actions: delete my account, and admin activation/deactivation.
 */
import {errorBuilder} from "../helper/errorBuilder.js";
import {checkId, checkText, checkOptionalText} from "../helper/checkUtils.js";
import {deleteUserById, findAllUsers, findProfile, setUserActive, updateProfile} from "../models/userModel.js";

//RGPD : le client supprime son compte ; ses commandes restent mais ne sont plus liées à lui
export const deleteAccount = async (userId) => {
    const deleted = await deleteUserById(userId);
    if (!deleted) {
        throw errorBuilder("Compte introuvable.", 404);
    }
};

// La liste des comptes pour l'admin.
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

// ===========MON PROFIL=============

//téléphone facultatif : chiffres, espaces, +, points, tirets et parenthèses, 6 à 20 caractères
const PHONE_PATTERN = /^[0-9 +().-]{6,20}$/;

// Les informations du client connecté pour « Mes informations ».
export const getProfile = async (userId) => {
    const profile = await findProfile(userId);
    if (!profile) {
        throw errorBuilder("Compte introuvable.", 404);
    }
    return profile;
};

//RGPD (droit de rectification) : le client corrige lui-même ses informations
//l'id vient du cookie : on ne peut modifier que SON compte ; l'e-mail et le rôle ne changent pas ici
export const changeProfile = async (userId, body) => {
    if (!body) throw errorBuilder("Données du profil obligatoires.");

    const phone = checkOptionalText(body.phone, "Téléphone", 20);
    if (phone !== null && !PHONE_PATTERN.test(phone)) {
        throw errorBuilder("Téléphone invalide.");
    }
    const profile = {
        lastName: checkText(body.last_name, "Nom", 60),
        firstName: checkText(body.first_name, "Prénom", 60),
        address: checkOptionalText(body.address, "Adresse", 255),
        phone,
    };

    const updated = await updateProfile(userId, profile);
    if (!updated) {
        throw errorBuilder("Compte introuvable.", 404);
    }
    return findProfile(userId);
};
