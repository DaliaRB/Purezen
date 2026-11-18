/*
 * Le texte d’introduction et les photos d’ambiance de chaque pièce, repris de ma maquette Figma (page « Page pièce »).
 * Ce sont des textes de présentation, pas des données métier : ils restent dans le front, la base n’a pas de colonne en plus.
 * La clé est le nom de la pièce en base (table categories). Les photos sont dans public/images/rooms/ :
 *   <photo>-1.jpg = la grande arche du haut, <photo>-2.jpg et <photo>-3.jpg = les deux arches « Idées d’ambiance ».
 *
 * In English: Intro text and mood photos for each room page, taken from the Figma mock-up.
 */

const ROOM_CONTENT = {
    "Entrée": {photo: "entree", intro: "L’entrée donne le ton. Un banc pour enlever ses chaussures, un miroir pour un dernier regard, et le bruit du dehors reste dehors."},
    "Salon": {photo: "salon", intro: "La pièce où l’on se pose. Des assises basses, une lumière douce, et assez de vide pour que le regard se repose aussi."},
    "Salle à manger": {photo: "salle-manger", intro: "Une grande table en bois massif, des chaises qu’on garde longtemps, et des repas qui s’étirent."},
    "Chambre": {photo: "chambre", intro: "Un lit bas, du lin, presque rien sur les murs. La chambre sert à une seule chose : bien dormir."},
    "Salle de bain": {photo: "sdb", intro: "Du bois qui aime l’eau, de la pierre, du coton épais. Une salle de bain qui ressemble à un petit onsen."},
    "Chambre bébé": {photo: "bebe", intro: "Des meubles doux et solides pour les premiers mois, en bois naturel, sans angle vif ni couleur criarde."},
    "Chambre enfant": {photo: "enfant", intro: "Une chambre qui laisse de la place pour jouer, lire et grandir, avec des meubles à sa hauteur."},
    "Chambre ado": {photo: "ado", intro: "Un coin pour travailler, un autre pour se poser. Des meubles simples qui suivent les goûts qui changent."},
    "Balcon et terrasse": {photo: "balcon", intro: "Même quelques mètres carrés suffisent : une chaise, des plantes, et le café du matin dehors."},
    "Jardin": {photo: "jardin", intro: "Une lanterne de pierre, le bruit de l’eau, des pas japonais. Le jardin devient un endroit où l’on ralentit."},
    "Plantes d’intérieur": {photo: "plantes-int", intro: "Des plantes faciles à vivre. On indique toujours celles qui sont sans danger pour les chats et les chiens."},
    "Plantes d’extérieur": {photo: "plantes-ext", intro: "Érable, bambou, camélia : des plantes qui donnent au balcon et au jardin un air de Japon, saison après saison."},
    "Mobilier pour animaux": {photo: "animaux-mob", intro: "Ils font partie de la famille : des paniers, des niches et des arbres à chat en bois, aussi beaux que le reste de la maison."},
    "Jouets pour animaux": {photo: "animaux-jouets", intro: "Des jouets en matières naturelles, pour jouer ensemble à la maison."},
    "Plantes sans danger": {photo: "plantes-sans-danger", intro: "Toutes nos plantes sans danger pour les chats et les chiens, vérifiées dans la liste de l’ASPCA, réunies au même endroit."},
};

//pièce ajoutée plus tard sans texte ni photo : on garde une page correcte (photo du salon, phrase générale)
const DEFAULT_CONTENT = {photo: "salon", intro: "Des meubles simples, en matières naturelles, choisis pour aller ensemble."};

const ROOM_IMAGES = "/images/rooms/";

// Renvoie le contenu d'une pièce à partir de son nom : intro et chemins des 3 photos (Room.jsx s'en sert).
export const roomContent = (name) => {
    const content = ROOM_CONTENT[name] || DEFAULT_CONTENT;
    return {
        intro: content.intro,
        hero: `${ROOM_IMAGES}${content.photo}-1.jpg`,
        ambiance: [`${ROOM_IMAGES}${content.photo}-2.jpg`, `${ROOM_IMAGES}${content.photo}-3.jpg`],
    };
};
