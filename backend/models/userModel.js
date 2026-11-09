//les requêtes des comptes.
/* ===== Rappel =====
 * Le rôle n'est jamais envoyé à l'INSERT :
 * la base met CUSTOMER par défaut → personne ne peut s'inscrire ADMIN.
 * affectedRows > 0 : vrai si une ligne a vraiment été modifiée ou supprimée.
 * ===== */

import db from "../config/database.js";
import {
    FIND_USER_BY_EMAIL,
    FIND_USER_BY_ID,
    INSERT_USER,
    DELETE_USER,
    FIND_ALL_USERS,
    UPDATE_IS_ACTIVE,
} from "../constants/dbConstants.js";

export const findUserByEmail = async (email) => {
    const [result] = await db.query(FIND_USER_BY_EMAIL,[email]);
    return result[0];
};
export const findUserById = async (userId) => {
    const [result] = await db.query(FIND_USER_BY_ID,[userId]);
    return result[0];
};

export const saveUser = async ({lastName, firstName, email, passwordHash}) => {
    const [result] = await db.query(INSERT_USER,[lastName, firstName, email, passwordHash]);
    return {
        user_id: result.insertId,
        last_name: lastName,
        first_name: firstName,
        email,
        role:"CUSTOMER"
    };
};

export const deleteUserById = async (userId) => {
    const [result] = await db.query(DELETE_USER,[userId]);
    return result.affectedRows > 0;
};

export const findAllUsers = async () => {
    const [result] = await db.query(FIND_ALL_USERS);
    return result;
};

export const setUserActive = async (userId,isActive) => {
    const [result] = await db.query(UPDATE_IS_ACTIVE, [isActive, userId]);
    return result.affectedRows > 0;
};

