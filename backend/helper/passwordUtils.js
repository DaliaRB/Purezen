/*
 * Je hache le mot de passe avec bcrypt avant de l’enregistrer, et je le compare à la connexion.
 * 12 tours : c’est volontairement lent, pour décourager quelqu’un qui essaierait des millions de mots de passe.
 * Le sel est ajouté tout seul par bcrypt : deux mots de passe identiques n’ont jamais le même hash.
 *
 * In English: Hashes passwords with bcrypt (12 rounds) and compares them at login.
 */
import bcrypt from 'bcrypt';
const SALT_ROUNDS = 12;
// Transforme un mot de passe en empreinte bcrypt (avec un sel aléatoire, 12 tours).
// C'est cette empreinte qui va en base. 12 tours = volontairement lent : essayer des milliards de mots de passe coûte trop cher.
export const hashPassword = async (password) =>{
    return bcrypt.hash(password, SALT_ROUNDS);
};
// À la connexion : bcrypt recalcule l'empreinte du mot de passe tapé et la compare à celle de la base.
// On ne « déchiffre » jamais rien : une empreinte ne se déchiffre pas.
export const comparePassword =async (password,hashPassword)=>{
    return bcrypt.compare(password, hashPassword);
};
