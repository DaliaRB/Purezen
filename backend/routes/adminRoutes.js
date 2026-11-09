/* ===== Reppel =====
 * Toutes les routes de l'administrateur au même endroit.
 * router.use(authenticate, authorizeRoles("ADMIN")) : UNE ligne protège toutes les routes en dessous → impossible d'en oublier une.
 * Sans cookie → 401 ; connecté en client → 403 (testé avec Jest et Postman).
 * ===== */
//toutes les routes de l'administrateur, au même endroit
import express from "express";
import {authenticate} from "../middlewares/authMiddleware.js";
import {authorizeRoles} from "../middlewares/roleMiddleware.js";
import {addProduct, deleteOneProduct, modifyProduct} from "../controllers/productController.js";
import {allOrders, updateStatus} from "../controllers/orderController.js";
import {activate, deactivate, getAllUsers} from "../controllers/userController.js";
import {readAuditLogs} from "../controllers/auditController.js";

const router = express.Router();

//1. qui es-tu ? 2. es-tu ADMIN ? → sinon 401 ou 403, pour TOUTES les routes en dessous
router.use(authenticate, authorizeRoles("ADMIN"));

// =======MEUBLES==========
router.post("/products", addProduct);
router.put("/products/:id", modifyProduct);
router.delete("/products/:id", deleteOneProduct);

// =======COMMANDES==========
router.get("/orders", allOrders);
router.patch("/orders/:id/status", updateStatus);

// =======COMPTES (comme userRoutes du prof)==========
router.get("/users", getAllUsers);
router.patch("/users/:id/deactivate", deactivate);
router.patch("/users/:id/activate", activate);

// =======JOURNAL D'AUDIT (MongoDB)==========
router.get("/audit", readAuditLogs);

export default router;
