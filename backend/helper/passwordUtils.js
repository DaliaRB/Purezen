/* ===== À DIRE À L’ORAL =====
 * Je hache le mot de passe avec bcrypt avant de l’enregistrer, et je le compare à la connexion.
 * 12 tours : c’est volontairement lent, pour décourager quelqu’un qui essaierait des millions de mots de passe.
 * Le sel est ajouté tout seul par bcrypt : deux mots de passe identiques n’ont jamais le même hash.
 *
 * In English: Hashes passwords with bcrypt (12 rounds) and compares them at login.
 * ===== */
import bcrypt from 'bcrypt';
const SALT_ROUNDS = 12;
export const hashPassword = async (password) =>{
    return bcrypt.hash(password, SALT_ROUNDS);
};
export const comparePassword =async (password,hashPassword)=>{
    return bcrypt.compare(password, hashPassword);
};
