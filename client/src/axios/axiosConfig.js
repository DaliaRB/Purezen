/* ===== À DIRE À L'ORAL =====
 * Instance axios commune (comme le formateur) avec l'adresse de l'API lue dans le .env (VITE_API_URL).
 * withCredentials: true → le navigateur envoie le cookie de connexion à chaque requête.
 * Différence avec le formateur : pas de jeton dans localStorage (lisible par un script pirate).
 * errorMessage : affiche le message de l'API pour une erreur prévue, un message général pour une panne.
 * ===== */
//comme le prof, mais SANS localStorage : le jeton est dans un cookie httpOnly
// withCredentials: true → le navigateur envoie le cookie à l'API à chaque requête
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8800/api/v1",
    withCredentials: true,
});

//message à afficher : celui de l'API pour une erreur prévue (400, 401, 404, 409…),
// un message général pour une panne (500, API arrêtée)
export const errorMessage = (err, fallback = "Une erreur est survenue. Réessayez.") => {
    const status = err.response?.status;
    if (status && (status < 500 || status === 503) && err.response.data?.error) return err.response.data.error;
    return fallback;
};

export default api;
