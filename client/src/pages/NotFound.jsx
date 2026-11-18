/*
 * La page 404, pour une adresse qui n’existe pas, avec un lien de retour vers l’accueil.
 *
 * In English: 404 page.
 */
import { Link} from "react-router-dom";
import {CLIENT_PATHS} from "../routes/path.js";

// La page 404, affichée pour toute adresse inconnue (route « * » dans App.jsx).
const NotFound = () =>(
    <div className="empty">
        <title>Page introuvable · Pure Zen</title>
        <h1>Page introuvable</h1>
        <Link to={CLIENT_PATHS.home} className="button">Retour à l’accueil</Link>
    </div>
);
export default NotFound;
