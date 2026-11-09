/* ===== rappel =====
 *  hacher et comparer un mot de passe avec bcrypt
 * Hacher ≠ chiffrer : on ne peut pas retrouver le mot de passe à partir du hash.
 * bcrypt est LENT exprès et ajoute un SEL (valeur au hasard) : deux mots de passe identiques donnent deux hash différents.
 * 12 tours : assez lent pour décourager une attaque par dictionnaire, assez rapide pour l'utilisateur.
 * ===== */
import bcrypt from 'bcrypt';
const SALT_ROUNDS = 12;
export const hashPassword = async (password) =>{
    return bcrypt.hash(password, SALT_ROUNDS);
};
export const comparePassword =async (password,hashPassword)=>{
    return bcrypt.compare(password, hashPassword);
};
