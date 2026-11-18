/*
 * Les adresses des pages, écrites une seule fois : si j’en change une, je ne la change qu’ici.
 *
 * In English: All front-end URLs in one place.
 */
//toutes les adresses du site au même endroit
export const CLIENT_PATHS = {
    home: "/",
    catalogue: "/catalogue",
    room: "/pieces/:id",
    product: "/produits/:id",
    cart: "/panier",
    orderSuccess: "/commande/merci",
    login: "/connexion",
    register: "/inscription",
    confirmEmail: "/confirmer-email",
    newsletterConfirm: "/newsletter/confirmer",
    newsletterUnsubscribe: "/newsletter/desinscription",
    myOrders: "/compte/commandes",
    admin: "/admin",
    legal: "/mentions-legales",
    privacy: "/confidentialite",
    terms: "/cgv",
};

//construit une adresse avec un id : roomPath(3) → "/pieces/3"
export const roomPath = (id) => `/pieces/${id}`;
// Construit l'adresse d'une fiche produit : productPath(3) → « /produits/3 ».
export const productPath = (id) => `/produits/${id}`;
