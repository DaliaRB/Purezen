/*
 * De petites fonctions et des libellés partagés par plusieurs pages.
 * Je les ai sortis des composants : un fichier de composant React ne doit exporter que des composants (règle ESLint de Vite).
 *
 * In English: Shared helpers: price formatting and labels.
 */
//prix en euros à la française : 289 → « 289,00 € »
export const formatPrice = (value) =>
    Number(value).toLocaleString("fr-FR", {style: "currency", currency: "EUR"});

//les 5 univers de la base (colonne universe) et leur nom affiché
export const UNIVERSE_LABELS = {
    INDOOR: "À l’intérieur",
    KIDS: "Enfants",
    OUTDOOR: "À l’extérieur",
    PLANTS: "Plantes",
    PETS: "Animaux",
};

//les statuts de commande (colonne status) en français
export const STATUS_LABELS = {
    PENDING_PAYMENT: "En attente de paiement",
    PAID: "Payée",
    SHIPPED: "Expédiée",
    DELIVERED: "Livrée",
    CANCELLED: "Annulée",
    REFUNDED: "Remboursée",
};

//listes fermées du catalogue : mêmes valeurs que l'API (backend/constants/catalogConstants.js)
//elles remplissent les filtres du catalogue ET les listes déroulantes du formulaire admin
export const MATERIALS = ["Chêne", "Frêne", "Hêtre", "Noyer", "Teck", "Lin", "Papier washi", "Pierre", "Rotin", "Plantes"];
export const COUNTRIES = ["Japon", "France", "Danemark", "Portugal"];
//seules les plantes peuvent être « sans danger pour les animaux »
export const PET_SAFE_MATERIAL = "Plantes";
