/*
 * Crée un compte administrateur depuis le terminal du serveur.
 * Le mot de passe est tapé au clavier, il n'est ni affiché ni écrit dans un fichier.
 * Sans terminal, le script lit 2 lignes. L'e-mail, puis le mot de passe.
 *
 * In English. Creates an administrator from the server terminal, the password is typed and never displayed.
 */
import readline from "node:readline";
import {Writable} from "node:stream";
import db from "../config/database.js";
import {hashPassword} from "../helper/passwordUtils.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//la même règle qu'à l'inscription
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,64}$/;

let hidden = false;
const output = new Writable({
    write(chunk, encoding, done) {
        if (!hidden) process.stdout.write(chunk, encoding);
        done();
    },
});
const rl = readline.createInterface({input: process.stdin, output, terminal: Boolean(process.stdin.isTTY)});
const lines = rl[Symbol.asyncIterator]();

const ask = async (question, secret = false) => {
    process.stdout.write(question);
    hidden = secret;
    const {value = ""} = await lines.next();
    hidden = false;
    if (secret) process.stdout.write("\n");
    return value;
};

try {
    const email = (await ask("E-mail de l'administrateur : ")).trim().toLowerCase();
    if (!EMAIL_REGEX.test(email)) throw new Error("Adresse e-mail invalide.");
    const password = await ask("Mot de passe (12 caractères minimum, majuscule, minuscule, chiffre, signe) : ", true);
    if (!PASSWORD_REGEX.test(password)) throw new Error("Mot de passe trop simple.");
    await db.query(
        "INSERT INTO users (last_name, first_name, email, password_hash, role, email_verified) VALUES (?, ?, ?, ?, 'ADMIN', TRUE)",
        ["Admin", "Pure Zen", email, await hashPassword(password)]
    );
    console.log("Compte administrateur créé.");
} catch (err) {
    console.error(err.code === "ER_DUP_ENTRY" ? "Cette adresse a déjà un compte." : err.message);
    process.exitCode = 1;
} finally {
    rl.close();
    await db.end();
}
