/*
 * Le point de départ du site React : il charge les polices, le CSS, puis affiche App.
 * Les polices sont installées dans le projet, donc aucune donnée ne part chez Google.
 *
 * In English: Entry point of the React app: fonts, global CSS, then the App component.
 */
import React from "react";
import ReactDOM from "react-dom/client";
//polices installées dans le projet : latin et latin-ext (le « ō » de Tōrō), chacun avec son unicode-range
import "./styles/fonts.css";
import "./styles/index.css";
import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <App/>
    </React.StrictMode>
);
