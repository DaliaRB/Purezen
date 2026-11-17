/*
 * Les listes fermées du catalogue : matériaux et pays de fabrication.
 * Elles servent à vérifier un meuble ajouté ou modifié par l'admin : une faute de frappe (« chene », « Frence »)
 * est refusée, donc chaque meuble apparaît bien dans les filtres du catalogue.
 * Les mêmes listes existent côté front (client/src/utils/format.js) pour les listes déroulantes.
 *
 * In English: Closed lists of materials and countries used to validate furniture data.
 */
export const MATERIALS = ["Chêne", "Frêne", "Hêtre", "Noyer", "Teck", "Lin", "Papier washi", "Pierre", "Rotin", "Plantes"];

export const COUNTRIES = ["Japon", "France", "Danemark", "Portugal"];

//seules les plantes peuvent être « sans danger pour les animaux » (choix du 16/11)
export const PET_SAFE_MATERIAL = "Plantes";
