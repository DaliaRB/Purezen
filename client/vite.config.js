/* ===== À DIRE À L'ORAL =====
 * Vite : l'outil qui lance le site pendant le développement (npm run dev, port 5173)
 * et qui construit la version finale optimisée (npm run build → dossier dist).
 * Il remplace Create React App, qui n'est plus maintenu.
 * ===== */
//Vite : l'outil qui lance le site en développement (npm run dev) et prépare la version finale (npm run build)
import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    server: {port: 5173},
});
