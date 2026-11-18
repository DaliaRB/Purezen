/*
 * C’est le contrôle à l’entrée du catalogue : tout ce qui arrive de l’URL ou du formulaire admin passe par ici.
 * L’univers doit faire partie d’une liste de 5 valeurs ; je nettoie le texte avec trim() et toUpperCase().
 * Contre l’injection SQL, j’ai deux protections : cette liste blanche ET la requête préparée.
 * Pour l’admin, je vérifie chaque champ : prix positif, stock entier, image qui commence par /images/ ou https://.
 * Je traduis aussi les erreurs MySQL : pièce inconnue → 400, meuble déjà commandé → 409.
 *
 * In English: Validates and cleans every catalogue input before it reaches the database.
 */
//service contient la logique métier : il vérifie ce qui arrive (URL ou formulaire)
// avant de l'envoyer au model (contrôle à l'entrée)
import {errorBuilder} from "../helper/errorBuilder.js";
import {checkId, checkText, checkOptionalText} from "../helper/checkUtils.js";
import {PRODUCT_SORTS} from "../constants/dbConstants.js";
import {PET_SAFE_MATERIAL} from "../constants/catalogConstants.js";
import {
    findAllProducts,
    findProductById,
    saveProduct,
    updateProduct,
    deleteProduct,
    findProductOptions,
    findBestSellers,
    countProducts,
} from "../models/productModel.js";

const ALL_UNIVERS = ["INDOOR", "KIDS", "OUTDOOR", "PLANTS", "PETS"];

//adresse d'une photo de meuble : /images/products/… (photos du site) ou /images/uploads/… (envoyées par l'admin),
//nom en minuscules, chiffres et tirets, puis .jpg, .jpeg, .png ou .webp
export const IMAGE_URL_PATTERN = /^\/images\/(products|uploads)\/[a-z0-9]+(-[a-z0-9]+)*\.(jpg|jpeg|png|webp)$/;

// ===========FILTRES DU CATALOGUE=============

// univers : absent → null (pas de filtre) ; sinon il doit être dans la liste
const cleanUnivers = (univers) => {
    if (univers === undefined) return null;
    if (typeof univers !== "string") throw errorBuilder("Univers inconnu.");
    const clean = univers.trim().toUpperCase();
    if (!ALL_UNIVERS.includes(clean)) throw errorBuilder("Univers inconnu.");
    return clean;
};

// texte libre (matériau, pays, recherche) : absent ou vide → null ; trop long ou pas un texte → 400
const cleanText = (value, name, max = 60) => {
    if (value === undefined) return null;
    if (typeof value !== "string") throw errorBuilder(`${name} invalide.`);
    const clean = value.trim();
    if (clean === "") return null;
    if (clean.length > max) throw errorBuilder(`${name} invalide.`);
    return clean;
};

// animaux : "true" ou "1" → 1, "false" ou "0" → 0, absent → null, autre chose → 400
const cleanPetSafe = (value) => {
    if (value === undefined) return null;
    if (value === "true" || value === "1") return 1;
    if (value === "false" || value === "0") return 0;
    throw errorBuilder("pet_safe doit valoir true ou false.");
};

// recherche par nom : % devant et derrière → « contient ce mot » (LIKE)
const cleanSearch = (value) => {
    const clean = cleanText(value, "Recherche", 120);
    return clean === null ? null : `%${clean}%`;
};

// tri : absent → par nom ; sinon il doit être dans la liste blanche
const cleanSort = (value) => {
    if (value === undefined) return "name";
    if (typeof value !== "string" || !Object.keys(PRODUCT_SORTS).includes(value)) {
        throw errorBuilder("Tri inconnu.");
    }
    return value;
};

//tous les filtres de l'URL, vérifiés et nettoyés
const cleanFilters = (query) => ({
    universe: cleanUnivers(query.universe),
    material: cleanText(query.material, "Matériau"),
    country: cleanText(query.country, "Pays"),
    petSafe: cleanPetSafe(query.pet_safe),
    search: cleanSearch(query.search),
});

// query = req.query en entier (tout ce qui est après le ? de l'URL)
export const getProducts = async (query) => {
    return findAllProducts(cleanFilters(query), cleanSort(query.sort));
};

// ===========PAGINATION=============

export const PAGE_SIZE = 12; //12 meubles par page dans le catalogue

//un nombre entier entre min et max, sinon 400 (?page=abc ou ?page=-1 sont refusés)
const cleanInteger = (value, name, min, max) => {
    const n = Number(value);
    if (typeof value !== "string" || !Number.isInteger(n) || n < min || n > max) {
        throw errorBuilder(`${name} invalide.`);
    }
    return n;
};

//?page=2 (et ?limit=12 facultatif) : une seule page, plus le total pour afficher « page 2 sur 3 »
export const getProductsPage = async (query) => {
    const filters = cleanFilters(query);
    const sort = cleanSort(query.sort);
    const page = cleanInteger(query.page, "Page", 1, 1000);
    const limit = query.limit === undefined ? PAGE_SIZE : cleanInteger(query.limit, "Nombre par page", 1, 48);
    const [products, total] = await Promise.all([
        findAllProducts(filters, sort, {limit, offset: (page - 1) * limit}),
        countProducts(filters),
    ]);
    return {products, total, page, limit};
};

// La fiche d'un meuble : id vérifié (400), meuble inconnu (404).
export const getProductById = async (id) => {
    const product = await findProductById(checkId(id, "Identifiant du meuble"));
    if (!product) {
        throw errorBuilder("Meuble introuvable.", 404);
    }
    return product;
};

// ===========MATÉRIAUX ET PAYS=============

//lettres (accents compris), espaces, tirets et apostrophes ; 2 à 40 caractères
const LABEL_PATTERN = /^\p{L}[\p{L} '’-]{1,39}$/u;
//« chene », « CHÊNE » et « Chêne » sont le même mot (ni majuscules ni accents)
const sameText = (a, b) => a.localeCompare(b, "fr", {sensitivity: "base"}) === 0;

//erreur humaine : « chene » devient le « Chêne » déjà en base ; une valeur nouvelle prend une majuscule
export const normalizeLabel = (value, name, existing = []) => {
    const clean = checkText(value, name, 40).replace(/\s+/g, " ");
    if (!LABEL_PATTERN.test(clean)) {
        throw errorBuilder(`${name} : lettres, espaces et tirets seulement (2 à 40 caractères).`);
    }
    const known = existing.find((label) => sameText(label, clean));
    return known || clean.charAt(0).toLocaleUpperCase("fr") + clean.slice(1);
};

//matériaux et pays déjà utilisés : filtres du catalogue et suggestions du formulaire admin
export const getProductOptions = () => findProductOptions();

// ===========MEILLEURES VENTES (accueil)=============

export const BEST_SELLERS_COUNT = 4; //4 cartes sur une ligne, comme dans la maquette Figma

// Les 4 meubles les plus vendus (commandes payées, expédiées ou livrées). Le nombre est fixé ici, pas par l'URL :
// personne ne peut demander 10 000 lignes. Tant que la boutique a peu de ventes, la requête complète avec les plus récents.
export const getBestSellers = () => findBestSellers(BEST_SELLERS_COUNT);

// ===========ADMIN : AJOUTER / MODIFIER / SUPPRIMER=============

//vérifie tout le formulaire d'un meuble et renvoie un objet propre
const checkProduct = (body, options = {materials: [], countries: []}) => {
    if (!body) throw errorBuilder("Données du meuble obligatoires.");

    const price = Number(body.price);
    if (!Number.isFinite(price) || price <= 0 || price > 99999999) {
        throw errorBuilder("Prix invalide.");
    }
    const stock = Number(body.stock);
    if (!Number.isInteger(stock) || stock < 0) {
        throw errorBuilder("Stock invalide.");
    }
    if (typeof body.pet_safe !== "boolean") {
        throw errorBuilder("pet_safe doit valoir true ou false.");
    }
    //l'image doit être un fichier du dossier des photos du site : pas d'adresse externe, pas de « ../ »,
    //seulement des lettres minuscules, des chiffres et des tirets (évite les fautes de frappe et les adresses piégées)
    const imageUrl = checkText(body.image_url, "Image", 255);
    if (!IMAGE_URL_PATTERN.test(imageUrl)) {
        throw errorBuilder("Image : choisissez une photo du site ou envoyez-en une depuis le formulaire.");
    }

    //matériau et pays : texte libre, mais mis en forme et rapproché des valeurs déjà en base (pas de doublon)
    const material = normalizeLabel(body.material, "Matériau", options.materials);
    const country = normalizeLabel(body.country_of_origin, "Pays", options.countries);
    if (body.pet_safe && material !== PET_SAFE_MATERIAL) {
        throw errorBuilder("Seules les plantes peuvent être « sans danger pour les animaux ».");
    }

    return {
        name: checkText(body.name, "Nom", 120),
        description: checkText(body.description, "Description", 2000),
        price: Math.round(price * 100) / 100, //2 chiffres après la virgule
        stock,
        dimensions: checkOptionalText(body.dimensions, "Dimensions", 60),
        material,
        country_of_origin: country,
        image_url: imageUrl,
        image_alt: checkText(body.image_alt, "Texte alternatif", 150),
        pet_safe: body.pet_safe,
        category_id: checkId(body.category_id, "Pièce"),
    };
};

//MySQL refuse une pièce qui n'existe pas (clé étrangère) : on traduit en 400
const translateDbError = (err) => {
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
        return errorBuilder("Pièce inconnue.");
    }
    if (err.code === "ER_ROW_IS_REFERENCED_2") {
        return errorBuilder("Ce meuble est dans une commande : il ne peut pas être supprimé. Mettez son stock à 0.", 409);
    }
    return err;
};

// Ajouter un meuble : checkProduct vérifie et met en forme tout le formulaire (avec les matériaux et pays
// déjà en base pour éviter les doublons), puis le model l'enregistre. Une pièce inconnue devient un 400 clair.
export const createProduct = async (body) => {
    const product = checkProduct(body, await findProductOptions());
    try {
        const productId = await saveProduct(product);
        return {product_id: productId, ...product};
    } catch (err) {
        throw translateDbError(err);
    }
};

// Modifier un meuble : mêmes vérifications que l'ajout.
export const editProduct = async (id, body) => {
    const productId = checkId(id, "Identifiant du meuble");
    const product = checkProduct(body, await findProductOptions());
    let updated;
    try {
        updated = await updateProduct(productId, product);
    } catch (err) {
        throw translateDbError(err);
    }
    if (!updated) throw errorBuilder("Meuble introuvable.", 404);
    return {product_id: productId, ...product};
};

// Supprimer un meuble : 409 s'il a déjà été commandé (on garde l'historique).
export const removeProduct = async (id) => {
    const productId = checkId(id, "Identifiant du meuble");
    let deleted;
    try {
        deleted = await deleteProduct(productId);
    } catch (err) {
        throw translateDbError(err);
    }
    if (!deleted) throw errorBuilder("Meuble introuvable.", 404);
};

/* En résumé : rien n’arrive à la base sans avoir été vérifié, et les erreurs restent compréhensibles pour l’utilisateur. */
