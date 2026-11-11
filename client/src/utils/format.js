/* ===== À DIRE À L'ORAL =====
 * Petites fonctions et libellés partagés par plusieurs pages, rangés à part :
 * un fichier de composant React ne doit exporter que des composants (règle d'ESLint pour le rechargement à chaud de Vite).
 * ===== */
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
