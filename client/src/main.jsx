/* ===== À DIRE À L'ORAL =====
 * Point d'entrée du front : React affiche <App/> dans la div #root de index.html.
 * Polices installées dans le projet (@fontsource) au lieu de Google Fonts : aucune donnée envoyée à un autre site (RGPD).
 * ===== */
//point d'entrée : React affiche <App/> dans la div #root de index.html
import React from "react";
import ReactDOM from "react-dom/client";
//polices installées dans le projet (pas de Google Fonts : rien n'est envoyé à un autre site, RGPD)
import "@fontsource/cormorant-garamond/300.css"; //Light : grand titre de l'accueil (Figma)
import "@fontsource/cormorant-garamond/400.css"; //Regular : titres de section
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/jost/300.css"; //Light : textes de présentation (Figma)
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "./styles/index.css";
import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <App/>
    </React.StrictMode>
);
