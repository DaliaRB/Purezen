/* ===== Rappel =====
 *  inscription et connexion
 * Mot de passe : 12 caractères minimum, majuscule, minuscule, chiffre, caractère spécial (recommandation CNIL).
 * RGPD : la case de consentement doit être cochée (rgpd_consent === true).
 * Email déjà pris → 400 avec un message neutre (pas de 409 qui dirait « ce compte existe »).
 * Message NEUTRE « Email ou mot de passe incorrect » dans les deux cas : un inconnu ne peut pas savoir quels emails ont un compte.
 * Le compte désactivé est vérifié APRÈS le mot de passe : on ne dit rien du compte à quelqu'un qui n'a pas le bon mot de passe.
 * publicUser : on ne renvoie jamais le hash au front.
 * ===== */

import { errorBuilder} from "../helper/errorBuilder.js";
import {checkText} from "../helper/checkUtils.js";
import {findUserByEmail, saveUser} from "../models/userModel.js";
import {comparePassword, hashPassword} from "../helper/passwordUtils.js";
import{generateToken} from "../helper/tokenUtils.js";

//email simple : quelque chose @ quelque chose . quelque chose
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//mot de passe (recommandation CNIL) : 12 caractères minimum, une minuscule, une majuscule, un chiffre, un caractère spécial
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,64}$/;

//ce qu'on renvoie au front: jamais le hash du password

const publicUser =(user) =>({
    id:user.user_id,
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    role: user.role,

});

const cleanEmail = (email) => {
    const clean = checkText(email,"Email",255 ).toLowerCase();
    if (!EMAIL_REGEX.test(clean)) {
        throw errorBuilder("Email invalide.");
    }
    return clean;
};

export const registerUser = async (body) => {
    if (!body) throw errorBuilder("Tous les champs sont obligatoires.");
    const {last_name, first_name, email, password, rgpd_consent} = body;

    const lastName = checkText(last_name, "Nom", 60);
    const firstName = checkText(first_name, "Prénom", 60);
    const cleanMail = cleanEmail(email);

    if (typeof password !== "string" || !PASSWORD_REGEX.test(password)) {
        throw errorBuilder("Mot de passe : 12 caractères minimum, avec une majuscule, une minuscule, un chiffre et un caractère spécial.");
    }
    //RGPD : le consentement doit être donné (case cochée)
    if (rgpd_consent !== true) {
        throw errorBuilder("Vous devez accepter la politique de confidentialité.");
    }

    const existingUser = await findUserByEmail(cleanMail);
    //message NEUTRE : on ne dit pas « cet email a déjà un compte »,
    // sinon un inconnu pourrait tester des emails pour savoir qui est client (énumération de comptes)
    if (existingUser) {
        throw errorBuilder("Inscription impossible avec ces informations. Si vous avez déjà un compte, connectez-vous.", 400);
    }
    const passwordHash = await hashPassword(password);
    const user = await saveUser({lastName, firstName, email: cleanMail, passwordHash});

    return {user: publicUser(user), token: generateToken(user)};
};

export const loginUser = async (body) => {
    if (!body || typeof body.email !=="string" || typeof body.password !=="string") {
        throw  errorBuilder("Email et mot de passe obligatoires.");
    }

    const existingUser = await findUserByEmail(body.email.trim().toLowerCase());

    //même message si l'email n'existe pas ou si le mot de passe est faux :
    // un inconnu ne peut pas savoir quels emails ont un compte (énumération de comptes)
    if (!existingUser) {
        throw errorBuilder("Email ou mot de passe incorrect.", 401);
    }
    const passwordIsValid = await comparePassword(body.password, existingUser.password_hash);
    if (!passwordIsValid) {
        throw errorBuilder("Email ou mot de passe incorrect.", 401);
    }

    //vérifié APRÈS le mot de passe : on ne dit rien du compte à quelqu'un qui n'a pas le bon mot de passe
    if (!existingUser.is_active) {
        throw errorBuilder("Compte désactivé.", 403);
    }

    return {user: publicUser(existingUser), token: generateToken(existingUser)};
};

