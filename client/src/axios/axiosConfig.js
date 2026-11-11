/* ===== À DIRE À L’ORAL =====
 * Mon instance axios, comme chez mon formateur, avec une différence : pas de jeton dans le localStorage.
 * withCredentials : le navigateur envoie tout seul le cookie de connexion à l’API.
 * errorMessage affiche le message de l’API pour une erreur prévue, et un message neutre pour une panne.
 *
 * In English: Axios instance that sends the login cookie, plus a helper for error messages.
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
