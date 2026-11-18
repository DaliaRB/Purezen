/*
 * Toutes les routes de l’administration.
 * Une seule ligne, router.use(authenticate, authorizeRoles("ADMIN")), protège toutes celles qui suivent : impossible d’en oublier une.
 *
 * In English: Admin routes, all protected by one router.use line.
 */
//toutes les routes de l'administrateur, au même endroit
import express from "express";
import {authenticate} from "../middlewares/authMiddleware.js";
import {authorizeRoles} from "../middlewares/roleMiddleware.js";
import {addProduct, deleteOneProduct, modifyProduct} from "../controllers/productController.js";
import {adminOrder, allOrders, updateStatus} from "../controllers/orderController.js";
import {dashboard} from "../controllers/statsController.js";
import {uploadedImages, uploadImage} from "../controllers/imageController.js";
import {receiveImage} from "../middlewares/uploadMiddleware.js";
import {newsletterStats, sendNewsletterIssueController} from "../controllers/newsletterController.js";
import {activate, deactivate, getAllUsers} from "../controllers/userController.js";
import {readAuditLogs} from "../controllers/auditController.js";

const router = express.Router();

//1. qui es-tu ? 2. es-tu ADMIN ? → sinon 401 ou 403, pour TOUTES les routes en dessous
router.use(authenticate, authorizeRoles("ADMIN"));

// =======TABLEAU DE BORD : chiffres clés et stock faible==========
router.get("/stats", dashboard);

// =======MEUBLES==========
router.get("/images", uploadedImages);               //photos déjà envoyées
router.post("/images", receiveImage, uploadImage);   //envoyer une photo (2 Mo, JPEG / PNG / WebP)
router.post("/products", addProduct);
router.put("/products/:id", modifyProduct);
router.delete("/products/:id", deleteOneProduct);

// =======COMMANDES==========
router.get("/orders", allOrders);       //?status=PAID&search=PZ-2026 (facultatifs)
router.get("/orders/:id", adminOrder);  //détail : client, adresse, lignes
router.patch("/orders/:id/status", updateStatus);

// =======COMPTES==========
router.get("/users", getAllUsers);
router.patch("/users/:id/deactivate", deactivate);
router.patch("/users/:id/activate", activate);

// =======NEWSLETTER : nombre d'abonnés, envoi aux abonnés confirmés==========
router.get("/newsletter", newsletterStats);
router.post("/newsletter/send", sendNewsletterIssueController);

// =======JOURNAL D'AUDIT (MongoDB)==========
router.get("/audit", readAuditLogs);

export default router;
