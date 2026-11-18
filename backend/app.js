/*
 * Ici, je monte l’application Express, un peu comme on assemble les pièces d’un meuble.
 * L’ordre compte : la route du webhook Stripe passe AVANT express.json, parce que Stripe signe le texte brut.
 * Helmet ajoute des en-têtes de sécurité, CORS n’autorise que mon site, et le JSON est limité à 10 ko.
 * Toutes les adresses commencent par /api/v1 : je pourrai faire une v2 sans casser la v1.
 * CORS : le navigateur bloque les appels venant d’un autre site, sauf l’origine autorisée.
 *
 * In English: Builds the Express app: security middlewares, JSON and cookie parsing, then every route under /api/v1.
 */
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
import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import webhookRoutes from "./routes/webhookRoutes.js";
import newsletterRoutes from "./routes/newsletterRoutes.js";

const app = express(); // cree app

//avec Docker, Nginx est devant l'API : on lui fait confiance (1 seul proxy) pour connaître la vraie adresse IP.
//sinon la limite de 5 essais de connexion compterait tous les visiteurs comme une seule personne.
//pas activé en développement : un pirate pourrait inventer son IP pour contourner la limite.
if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY));

app.use(helmet()); //ajoute des en-têtes de sécurité HTTP (CSP, X-Frame-Options, nosniff, HSTS…)
app.use(cors({origin: process.env.CLIENT_URL, credentials: true}));
//seul le front (CLIENT_URL) peut appeler l'API et envoyer ses cookies

//le webhook Stripe AVANT express.json : il a besoin du corps brut pour vérifier la signature
app.use("/api/v1/webhooks", webhookRoutes);

app.use(express.json({limit: "10kb"})); //lit le JSON et le met dans req.body (10 ko maximum)
app.use(cookieParser()); //lit les cookies et les met dans req.cookies

//use des routes
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/newsletter", newsletterRoutes);

app.get('/api/v1/health', (req, res) => {
    res.json({status: 'ok'})
})

export default app; //export pour index et supertest
