/*
 * Le controller des meubles : le catalogue public et les actions de l’admin.
 * req.query, c’est tout ce qui suit le « ? » de l’URL ; req.params.id, l’id dans l’adresse ; req.body, le JSON envoyé.
 * 201 après un ajout. Chaque action de l’admin est notée dans le journal MongoDB, sans attendre (le journal ne ralentit pas la réponse).
 *
 * In English: HTTP layer for furniture: public catalogue and admin actions.
 */
//le controller gère le HTTP : il lit la requête, appelle le service, renvoie la réponse
import {sendError} from "../helper/errorHandler.js";
import {
    getProducts,
    getProductsPage,
    getProductById,
    createProduct,
    editProduct,
    removeProduct,
    getProductOptions,
    getBestSellers,
} from "../services/productService.js";
import {logEvent} from "../services/auditService.js";

// GET /api/v1/products : le catalogue. Deux cas :
// - avec ?page= : une seule page (12 meubles) + le total dans l'en-tête X-Total-Count (pour « page 1 sur 2 ») ;
// - sans page : tous les meubles (l'admin, l'accueil et les anciens appels continuent de marcher).
export const getAllProducts = async (req, res) => {
    try {
        //?page=… : une seule page ; le total part dans l'en-tête X-Total-Count (la réponse reste une liste)
        if (req.query.page !== undefined) {
            const {products, total} = await getProductsPage(req.query);
            res.set("X-Total-Count", String(total));
            return res.json(products);
        }
        const products = await getProducts(req.query); //tous les filtres de l'URL
        return res.json(products);
    } catch (err) {
        return sendError(res, err);
    }
};

// GET /api/v1/products/options : les matériaux et pays déjà utilisés, pour les filtres et les suggestions.
export const productOptions = async (req, res) => {
    try {
        const options = await getProductOptions();
        return res.json(options);
    } catch (err) {
        return sendError(res, err);
    }
};

// GET /api/v1/products/best-sellers : les 4 meubles les plus vendus, pour la section « Nos meilleures ventes » de l'accueil.
export const bestSellers = async (req, res) => {
    try {
        return res.json(await getBestSellers());
    } catch (err) {
        return sendError(res, err);
    }
};

// GET /api/v1/products/:id : la fiche d'un meuble.
export const getOneProduct = async (req, res) => {
    try {
        const product = await getProductById(req.params.id);
        return res.json(product);
    } catch (err) {
        return sendError(res, err);
    }
};

// ===========ADMIN=============

// POST /api/v1/admin/products : ajouter un meuble. Le service vérifie et met en forme chaque champ ;
// l'action est notée dans le journal d'audit (qui a ajouté quoi).
export const addProduct = async (req, res) => {
    try {
        const product = await createProduct(req.body);
        logEvent("PRODUCT_CREATED", {email: req.user.email, ip: req.ip, details: {product_id: product.product_id, name: product.name}});
        return res.status(201).json({message: "Meuble ajouté.", product});
    } catch (err) {
        return sendError(res, err);
    }
};

// PUT /api/v1/admin/products/:id : modifier un meuble (mêmes vérifications que l'ajout), noté dans le journal.
export const modifyProduct = async (req, res) => {
    try {
        const product = await editProduct(req.params.id, req.body);
        logEvent("PRODUCT_UPDATED", {email: req.user.email, ip: req.ip, details: {product_id: product.product_id}});
        return res.json({message: "Meuble modifié.", product});
    } catch (err) {
        return sendError(res, err);
    }
};

// DELETE /api/v1/admin/products/:id : supprimer un meuble. Refusé (409) s'il a déjà été commandé :
// on garde l'historique des commandes.
export const deleteOneProduct = async (req, res) => {
    try {
        await removeProduct(req.params.id);
        logEvent("PRODUCT_DELETED", {email: req.user.email, ip: req.ip, details: {product_id: Number(req.params.id)}});
        return res.json({message: "Meuble supprimé."});
    } catch (err) {
        return sendError(res, err);
    }
};

/* En résumé : le controller ne fait que traduire entre HTTP et le service, et il garde une trace des actions de l’admin. */
