/*
 * Ici, je monte l’application Express. La sécurité, la lecture du JSON et toutes les routes.
 * La route du webhook Stripe passe avant express.json, car Stripe signe le texte brut.
 *
 * In English. Builds the Express app. Security middlewares, JSON and cookie parsing, then every route under /api/v1.
 */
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
import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import webhookRoutes from "./routes/webhookRoutes.js";
import {blockScanners, generalLimiter} from "./middlewares/robotMiddleware.js";

const app = express(); // cree app

//avec Docker, Nginx est devant l'API. On lui fait confiance, 1 seul proxy, pour connaître la vraie adresse IP.
//sinon la limite de 5 essais de connexion compterait tous les visiteurs comme une seule personne.
//pas activé en développement. Un pirate pourrait inventer son IP pour contourner la limite.
if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY));

app.use(helmet()); //ajoute des en-têtes de sécurité HTTP, CSP, X-Frame-Options, nosniff, HSTS…
app.use(cors({origin: process.env.CLIENT_URL, credentials: true}));
//seul le front, CLIENT_URL, peut appeler l'API et envoyer ses cookies

//le webhook Stripe avant express.json. Il a besoin du corps brut pour vérifier la signature
app.use("/api/v1/webhooks", webhookRoutes);

//contre les robots, après le webhook. Les messages de Stripe ne sont jamais bloqués
app.use(blockScanners);
app.use(generalLimiter);

app.use(express.json({limit: "10kb"})); //lit le JSON et le met dans req.body, 10 ko maximum
app.use(cookieParser()); //lit les cookies et les met dans req.cookies

//use des routes
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/admin", adminRoutes);

app.get('/api/v1/health', (req, res) => {
    res.json({status: 'ok'})
})

export default app; //export pour index et supertest
