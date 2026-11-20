/*
 * Hache le mot de passe avec bcrypt et le compare à la connexion.
 *
 * In English. Hashes passwords with bcrypt, 12 rounds, and compares them at login.
 */
import bcrypt from 'bcrypt';
const SALT_ROUNDS = 12;
// Transforme un mot de passe en empreinte bcrypt, avec un sel aléatoire, 12 tours.
// C'est cette empreinte qui va en base. 12 tours = volontairement lent. Essayer des milliards de mots de passe coûte trop cher.
export const hashPassword = async (password) =>{
    return bcrypt.hash(password, SALT_ROUNDS);
};
// À la connexion. Bcrypt recalcule l'empreinte du mot de passe tapé et la compare à celle de la base.
// On ne « déchiffre » jamais rien. Une empreinte ne se déchiffre pas.
export const comparePassword =async (password,hashPassword)=>{
    return bcrypt.compare(password, hashPassword);
};
