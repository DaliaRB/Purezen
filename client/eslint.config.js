/* ===== À DIRE À L'ORAL =====
 * ESLint relit le code du front et signale les erreurs AVANT de lancer le site
 * (variable inutilisée, faute de frappe, règle des hooks React non respectée…).
 * Même outil que pour le back : la qualité du code est vérifiée des deux côtés.
 * ===== */
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import {defineConfig, globalIgnores} from "eslint/config";

export default defineConfig([
    globalIgnores(["dist"]), //le dossier construit n'est pas notre code
    {
        files: ["**/*.{js,jsx}"],
        extends: [
            js.configs.recommended, //les règles de base de JavaScript
            reactHooks.configs.flat.recommended, //les règles des hooks (useState, useEffect…)
            reactRefresh.configs.vite, //les composants se rechargent bien pendant le développement
        ],
        languageOptions: {
            globals: globals.browser, //le code tourne dans le navigateur (window, localStorage…)
            parserOptions: {ecmaFeatures: {jsx: true}},
        },
        rules: {
            //un contexte exporte son composant Provider ET son hook (useAuth, useCart) : c'est le modèle du formateur
            "react-refresh/only-export-components": ["error", {allowExportNames: ["useAuth", "useCart"]}],
        },
    },
]);
