/*
 * Des petites fonctions et des libellés utilisés par plusieurs pages.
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

//« Fabriqué au Japon », « en France », « aux Pays-Bas » : le bon petit mot selon le pays.
//Les pays au pluriel prennent « aux », les pays qui commencent par une voyelle ou finissent par « e » prennent « en », sinon « au ».
const PLURAL = ["États-Unis", "Pays-Bas", "Philippines", "Émirats arabes unis"];
const MASCULINE_E = ["Mexique", "Cambodge", "Mozambique", "Zimbabwe"];
export const madeIn = (country) => {
    if (!country) return "";
    if (PLURAL.includes(country)) return `Fabriqué aux ${country}`;
    if (MASCULINE_E.includes(country)) return `Fabriqué au ${country}`;
    if (/^[aeiouyàâéèêëîïôöûüh]/i.test(country) || country.endsWith("e")) return `Fabriqué en ${country}`;
    return `Fabriqué au ${country}`;
};

//« Stock faible » à partir de ce nombre : le visiteur ne voit jamais le chiffre exact
export const LOW_STOCK = 3;

//seules les plantes peuvent être « sans danger pour les animaux »
export const PET_SAFE_MATERIAL = "Plantes";
