/*
 * Les règles du catalogue partagées par plusieurs fichiers.
 * Les matériaux et les pays ne sont plus des listes fixes : l'admin peut en ajouter, et le service
 * les met en forme (voir productService) pour éviter les doublons comme « chene » et « Chêne ».
 *
 * In English: Shared catalogue rules.
 */

//seules les plantes peuvent être « sans danger pour les animaux » (choix du 16/11)
export const PET_SAFE_MATERIAL = "Plantes";
