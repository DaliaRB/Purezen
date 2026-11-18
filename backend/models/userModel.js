/*
 * Le model des comptes : chercher par e-mail ou par id, créer, supprimer, activer ou désactiver.
 * Je ne renvoie jamais le hash du mot de passe, sauf à la connexion, où le service en a besoin pour comparer.
 * Le rôle n’est jamais envoyé à l’INSERT : la base met CUSTOMER par défaut, donc personne ne peut s’inscrire ADMIN.
 *
 * In English: Reads and writes user accounts in MySQL.
 */
import db from "../config/database.js";
import {
    FIND_USER_BY_EMAIL,
    FIND_USER_BY_ID,
    INSERT_USER,
    DELETE_USER,
    FIND_ALL_USERS,
    UPDATE_IS_ACTIVE,
    FIND_PROFILE,
    SET_VERIFICATION,
    FIND_USER_BY_VERIFICATION,
    MARK_EMAIL_VERIFIED,
    UPDATE_PROFILE,
} from "../constants/dbConstants.js";

// Un utilisateur par son e-mail, AVEC l'empreinte du mot de passe : seulement pour la connexion.
export const findUserByEmail = async (email) => {
    const [result] = await db.query(FIND_USER_BY_EMAIL,[email]);
    return result[0];
};
// Un utilisateur par son id, SANS mot de passe : authMiddleware s'en sert à chaque requête.
export const findUserById = async (userId) => {
    const [result] = await db.query(FIND_USER_BY_ID,[userId]);
    return result[0];
};

// Crée un compte (le rôle n'est pas envoyé : la base met CUSTOMER par défaut, personne ne s'inscrit ADMIN).
export const saveUser = async ({lastName, firstName, email, passwordHash}) => {
    const [result] = await db.query(INSERT_USER,[lastName, firstName, email, passwordHash]);
    return {
        user_id: result.insertId,
        last_name: lastName,
        first_name: firstName,
        email,
        role:"CUSTOMER",
        email_verified: false, //une nouvelle adresse doit être confirmée
    };
};

// Supprime un compte ; ses commandes restent avec user_id = NULL (ON DELETE SET NULL).
export const deleteUserById = async (userId) => {
    const [result] = await db.query(DELETE_USER,[userId]);
    return result.affectedRows > 0;
};

// Tous les comptes pour l'admin, sans mot de passe.
export const findAllUsers = async () => {
    const [result] = await db.query(FIND_ALL_USERS);
    return result;
};

// Active ou désactive un compte (is_active).
export const setUserActive = async (userId,isActive) => {
    const [result] = await db.query(UPDATE_IS_ACTIVE, [isActive, userId]);
    return result.affectedRows > 0;
};

//« mon profil » : les informations du client connecté
export const findProfile = async (userId) => {
    const [result] = await db.query(FIND_PROFILE, [userId]);
    return result[0];
};

// Enregistre « Mes informations » (nom, prénom, adresse, téléphone) du client connecté.
export const updateProfile = async (userId, {lastName, firstName, address, phone}) => {
    const [result] = await db.query(UPDATE_PROFILE, [lastName, firstName, address, phone, userId]);
    return result.affectedRows > 0;
};

// ===========CONFIRMATION DE L'E-MAIL===========
export const setVerification = async (userId, tokenHash) => {
    await db.query(SET_VERIFICATION, [tokenHash, userId]);
};

// Trouve le compte qui a cette empreinte de lien de confirmation, si le lien n'a pas expiré.
export const findUserByVerification = async (tokenHash) => {
    const [result] = await db.query(FIND_USER_BY_VERIFICATION, [tokenHash]);
    return result[0];
};

// Adresse confirmée : email_verified = TRUE, et le jeton est effacé (il ne sert qu'une fois).
export const markEmailVerified = async (userId) => {
    await db.query(MARK_EMAIL_VERIFIED, [userId]);
};
