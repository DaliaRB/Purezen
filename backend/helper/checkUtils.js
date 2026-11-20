/*
 * Mes petites fonctions pour vérifier un id ou un texte, utilisées par tous les services.
 *
 * In English: Small reusable checks for ids and texts coming from the request.
 */
import {errorBuilder} from "./errorBuilder.js";

//un identifiant doit être un entier positif (/products/abc ou /products/-1 → 400)
export const checkId = (value, name = "Identifiant") => {
    const id = Number(value);
    if (!Number.isInteger(id) || id <= 0) {
        throw errorBuilder(`${name} invalide.`);
    }
    return id;
};

//texte obligatoire : doit être un texte, non vide après trim(), pas trop long
export const checkText = (value, name, max) => {
    if (typeof value !== "string" || value.trim() === "") {
        throw errorBuilder(`${name} obligatoire.`);
    }
    const clean = value.trim();
    if (clean.length > max) {
        throw errorBuilder(`${name} : ${max} caractères maximum.`);
    }
    return clean;
};

//texte facultatif : absent ou vide → null
export const checkOptionalText = (value, name, max) => {
    if (value === undefined || value === null || value === "") {
        return null;
    }
    return checkText(value, name, max);
};
