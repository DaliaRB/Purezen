/*
 * Mes petites fonctions pour vérifier un id ou un texte, utilisées par tous les services.
 *
 * In English. Small reusable checks for ids and texts coming from the request.
 */
import {errorBuilder} from "./errorBuilder.js";

//un identifiant doit être un entier positif, /products/abc ou /products/-1 → 400
export const checkId = (value, name = "Identifiant") => {
    const id = Number(value);
    if (!Number.isInteger(id) || id <= 0) {
        throw errorBuilder(`${name} invalide.`);
    }
    return id;
};

//caractères invisibles. Un robot peut y cacher des mots que personne ne voit. Les retours à la ligne restent
// eslint-disable-next-line no-control-regex
const INVISIBLE = /[\p{Cf}\p{Co}\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/gu;

//texte obligatoire. Doit être un texte, non vide après trim(), pas trop long
export const checkText = (value, name, max) => {
    const clean = typeof value === "string" ? value.replace(INVISIBLE, "").trim() : "";
    if (clean === "") {
        throw errorBuilder(`${name} obligatoire.`);
    }
    if (clean.length > max) {
        throw errorBuilder(`${name} : ${max} caractères maximum.`);
    }
    return clean;
};

//un nom ou un prénom. Pas de lien, car le prénom est écrit dans l'e-mail de confirmation.
//sinon un robot pourrait envoyer sa publicité à des inconnus avec notre adresse
const LINK = /https?:|www\.|[/\\@<>]|\.(com|net|org|info|fr|eu|io|ru|cn|xyz|top|shop|site|online)\b/i;
export const checkName = (value, name, max) => {
    const clean = checkText(value, name, max).replace(/\s+/g, " ");
    if (LINK.test(clean)) {
        throw errorBuilder(`${name} invalide.`);
    }
    return clean;
};

//texte facultatif. Absent ou vide → null
export const checkOptionalText = (value, name, max) => {
    if (value === undefined || value === null || value === "") {
        return null;
    }
    return checkText(value, name, max);
};
