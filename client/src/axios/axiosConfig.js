/*
 * Ma configuration d’axios pour appeler l’API.
 * Le navigateur envoie tout seul le cookie de connexion, il n’y a pas de jeton dans le localStorage.
 *
 * In English. Axios instance that sends the login cookie, plus a helper for error messages.
 */
import axios from "axios";
import {needsProof, solveProof} from "./proof";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8800/api/v1",
    withCredentials: true,
});

//avant un geste sensible, on demande un petit calcul à l'API et on envoie la réponse avec la demande
api.interceptors.request.use(async (config) => {
    if (needsProof(config)) {
        const {data} = await api.get("/auth/proof");
        config.headers.set("X-Proof", await solveProof(data));
    }
    return config;
});

//message à afficher. Celui de l'API pour une erreur prévue, 400, 401, 404, 409…
// un message général pour une panne, 500, API arrêtée
export const errorMessage = (err, fallback = "Une erreur est survenue. Réessayez.") => {
    const status = err.response?.status;
    if (status && (status < 500 || status === 503) && err.response.data?.error) return err.response.data.error;
    return fallback;
};

export default api;
