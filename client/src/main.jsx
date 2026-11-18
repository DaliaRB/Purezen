/*
 * Le point de départ du site React : je charge les polices, le CSS, puis j’affiche App.
 * Les polices sont installées dans le projet (@fontsource) au lieu de Google Fonts : aucune donnée n’est envoyée à un autre site (RGPD).
 *
 * In English: Entry point of the React app: fonts, global CSS, then the App component.
 */
//point d'entrée : React affiche <App/> dans la div #root de index.html
import React from "react";
import ReactDOM from "react-dom/client";
//polices installées dans le projet (pas de Google Fonts : rien n'est envoyé à un autre site, RGPD)
//seulement les alphabets utiles : latin (le français) et latin-ext (le « ō » de Tōrō ou Shokudō).
//Avant, les sous-ensembles cyrillique, grec et vietnamien étaient aussi copiés dans le site construit, pour rien.
import "@fontsource/cormorant-garamond/latin-300.css"; //Light : grand titre de l'accueil (Figma)
import "@fontsource/cormorant-garamond/latin-ext-300.css";
import "@fontsource/cormorant-garamond/latin-400.css"; //Regular : titres de section
import "@fontsource/cormorant-garamond/latin-ext-400.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-ext-500.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-ext-600.css";
import "@fontsource/jost/latin-300.css"; //Light : textes de présentation (Figma)
import "@fontsource/jost/latin-ext-300.css";
import "@fontsource/jost/latin-400.css";
import "@fontsource/jost/latin-ext-400.css";
import "@fontsource/jost/latin-500.css";
import "@fontsource/jost/latin-ext-500.css";
import "./styles/index.css";
import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <App/>
    </React.StrictMode>
);
