/* ===== À DIRE À L'ORAL =====
 * Rôle : configure l'application Express : middlewares de sécurité, lecture du JSON et des cookies, routes.
 * L'ordre compte : le webhook Stripe est AVANT express.json, car Stripe signe le corps BRUT.
 * Sécurité : helmet (en-têtes HTTP), cors limité à CLIENT_URL avec credentials (cookies), JSON limité à 10 ko.
 * Toutes les adresses commencent par /api/v1 : on pourra faire une v2 sans casser la v1.
 * Question possible : « À quoi sert CORS ? » → le navigateur bloque les appels d'un autre site, sauf l'origine autorisée.
 * ===== */
//preparation des configurations api
import 'dotenv/config' //charge env
import express from 'express';
import cors from 'cors';
import helmet from "helmet";
import cookieParser from "cookie-parser";
//import des routes
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
//étape 4 : import orderRoutes from "./routes/orderRoutes.js";
//étape 5 : import adminRoutes from "./routes/adminRoutes.js";
//étape 4 : import webhookRoutes from "./routes/webhookRoutes.js";

const app = express(); // cree app

app.use(helmet()); //ajoute des en-têtes de sécurité HTTP (CSP, X-Frame-Options, nosniff, HSTS…)
app.use(cors({origin: process.env.CLIENT_URL, credentials: true}));
//seul le front (CLIENT_URL) peut appeler l'API et envoyer ses cookies

//le webhook Stripe AVANT express.json : il a besoin du corps brut pour vérifier la signature
//étape 4  : app.use("/api/v1/webhooks", webhookRoutes);

app.use(express.json({limit: "10kb"})); //lit le JSON et le met dans req.body (10 ko maximum)
app.use(cookieParser()); //lit les cookies et les met dans req.cookies

//use des routes
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
//étape 4 : app.use("/api/v1/orders", orderRoutes);
//étape 5 : app.use("/api/v1/admin", adminRoutes);

app.get('/api/v1/health', (req, res) => {
    res.json({status: 'ok'})
})

export default app; //export pour index et supertest
