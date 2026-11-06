/* ===== À DIRE À L'ORAL =====
 * Rôle : configure l'application Express : middlewares de sécurité, lecture du JSON, routes.
 * Sécurité : helmet (en-têtes HTTP), cors limité à CLIENT_URL avec credentials (cookies).
 * Toutes les adresses commencent par /api/v1 : on pourra faire une v2 sans casser la v1.
 * (ce bloc sera remplacé par celui de la version finale : cookies, webhook Stripe, admin)
 * ===== */
//preparation des configurations api
import 'dotenv/config' //charge env
import express from 'express';
import cors from 'cors';
import helmet from "helmet";
//importe express et deux middleware de securite
//import des routes
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";

//
const app = express(); // cree app
app.use(express.json());  //lit req en json  et met dans req.body
app.use(helmet()); //ajoute des en-têtes de sécurité HTTP :
// CSP, X-Frame-Options, nosniff…
// L’un d’eux (HSTS) demande au navigateur d’utiliser HTTPS
app.use(cors({origin: process.env.CLIENT_URL, credentials: true}));
//front client url apppel api et envoy cookies depuis le front end

//use des routes
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/products", productRoutes)
//
app.get('/api/v1/health', (req, res) => {
    res.json({status: 'ok'})
})

export default app; //export pour index et supertest

