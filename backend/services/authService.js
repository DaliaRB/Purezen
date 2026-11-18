/*
 * L’inscription et la connexion.
 * À l’inscription : RGPD coché, mot de passe solide (12 caractères, 4 types), e-mail en minuscules, puis hachage bcrypt.
 * Mes messages sont volontairement neutres : un inconnu ne peut pas savoir si un e-mail a déjà un compte.
 * À la connexion, je vérifie si le compte est désactivé APRÈS le mot de passe : je ne dis rien à quelqu’un qui n’a pas le bon mot de passe.
 *
 * In English: Registration and login: strong password, bcrypt hash, neutral error messages.
 */
import { errorBuilder} from "../helper/errorBuilder.js";
import {checkText} from "../helper/checkUtils.js";
import {createHash, randomBytes} from "node:crypto";
import {findUserByEmail, findUserByVerification, markEmailVerified, saveUser, setVerification} from "../models/userModel.js";
import {sendVerificationEmail} from "./mailService.js";
import {comparePassword, hashPassword} from "../helper/passwordUtils.js";
import{generateToken} from "../helper/tokenUtils.js";

//email simple : quelque chose @ quelque chose . quelque chose
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//mot de passe (recommandation CNIL) : 12 caractères minimum, une minuscule, une majuscule, un chiffre, un caractère spécial
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,64}$/;

//ce qu'on renvoie au front: jamais le hash du password

// Ce qu'on renvoie au navigateur à propos d'un utilisateur : jamais l'empreinte du mot de passe.
const publicUser =(user) =>({
    id:user.user_id,
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    role: user.role,
    email_verified: Boolean(user.email_verified),
});

// ===========CONFIRMATION DE L'E-MAIL=============

//l'empreinte SHA-256 du jeton : c'est elle qu'on garde en base. Si la base fuit, les liens restent inutilisables.
const hashToken = (token) => createHash("sha256").update(token).digest("hex");

//crée un nouveau jeton (32 octets aléatoires), garde son empreinte et envoie le lien par e-mail.
//Si l'envoi échoue (serveur d'e-mails arrêté), le compte reste créé : le client pourra demander un nouvel e-mail.
export const startEmailVerification = async ({id, email, first_name}) => {
    const token = randomBytes(32).toString("hex");
    await setVerification(id, hashToken(token));
    try {
        await sendVerificationEmail({email, firstName: first_name, token});
        return true;
    } catch (err) {
        console.error("Envoi de l'e-mail de confirmation impossible :", err.message);
        return false;
    }
};

//le client a cliqué sur le lien : on cherche l'empreinte du jeton, encore valable
export const confirmEmail = async (token) => {
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
        throw errorBuilder("Lien de confirmation invalide.");
    }
    const user = await findUserByVerification(hashToken(token));
    if (!user) {
        throw errorBuilder("Lien de confirmation invalide ou expiré. Demandez un nouvel e-mail depuis « Mon compte ».");
    }
    await markEmailVerified(user.user_id);
    return {email: user.email};
};

// E-mail en minuscules et sans espaces autour, puis vérifié : « Lea@Exemple.fr » et « lea@exemple.fr » sont le même compte.
const cleanEmail = (email) => {
    const clean = checkText(email,"Email",255 ).toLowerCase();
    if (!EMAIL_REGEX.test(clean)) {
        throw errorBuilder("Email invalide.");
    }
    return clean;
};

// L'inscription, étape par étape : champs obligatoires, e-mail, mot de passe fort (CNIL), case RGPD,
// puis e-mail déjà utilisé ? (message neutre), hachage bcrypt, création du compte, envoi du lien de confirmation.
// Appelé par authController.register, qui pose ensuite le cookie.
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
    const publicData = publicUser(user);
    await startEmailVerification(publicData); //l'e-mail avec le lien de confirmation

    return {user: publicData, token: generateToken(user)};
};

// La connexion : même message si l'e-mail est inconnu ou si le mot de passe est faux (anti-énumération),
// bcrypt compare les empreintes, puis on vérifie que le compte est actif. Renvoie l'utilisateur public et le jeton.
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

/* En résumé : un mot de passe jamais stocké en clair, et des messages qui ne trahissent pas qui est client. */
