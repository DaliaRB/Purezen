/*
 * Vite : l'outil qui lance le site pendant le développement (npm run dev, port 5173)
 * et qui construit la version finale optimisée (npm run build → dossier dist).
 * Il remplace Create React App, qui n'est plus maintenu.
 */
//Vite : l'outil qui lance le site en développement (npm run dev) et prépare la version finale (npm run build)
import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";
import {readdirSync} from "node:fs";

//liste des photos de meubles, lue dans public/images/products au démarrage (dev) ou à la construction (Docker).
//Le formulaire admin l'importe (import productImages from "virtual:product-images") pour proposer une liste
//déroulante : l'admin choisit une image qui existe vraiment, il ne tape plus son adresse.
//Une nouvelle photo apparaît après un redémarrage de npm run dev ou une reconstruction de l'image Docker.
const productImages = () => ({
    name: "product-images",
    resolveId: (id) => (id === "virtual:product-images" ? "\0virtual:product-images" : null),
    load(id) {
        if (id !== "\0virtual:product-images") return null;
        const files = readdirSync(new URL("./public/images/products", import.meta.url))
            .filter((file) => /^[a-z0-9]+(-[a-z0-9]+)*\.(jpg|jpeg|png|webp)$/.test(file))
            .sort();
        return `export default ${JSON.stringify(files)};`;
    },
});

export default defineConfig({
    plugins: [react(), productImages()],
    server: {port: 5173},
    //tests du front (npm test) : Vitest lance les fichiers *.test.jsx dans un faux navigateur (jsdom)
    test: {environment: "jsdom", include: ["src/**/*.test.{js,jsx}"]},
});
