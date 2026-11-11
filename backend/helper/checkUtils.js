/* ===== À DIRE À L’ORAL =====
 * Mes petits outils de vérification, réutilisés par tous les services : un identifiant valide, un texte obligatoire, un texte facultatif.
 * Je vérifie d’abord le TYPE : une valeur envoyée deux fois dans l’URL arrive sous forme de tableau, et je réponds 400 au lieu de planter.
 *
 * In English: Small reusable checks for ids and texts coming from the request.
 * ===== */
//petits outils de vérification utilisés par les services (contrôle à l'entrée)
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
