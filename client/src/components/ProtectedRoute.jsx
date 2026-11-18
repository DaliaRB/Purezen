/*
 * Si personne n’est connecté, je renvoie vers la connexion, en gardant la page demandée pour y revenir ensuite.
 * C’est un confort pour l’utilisateur : la vraie sécurité est dans l’API.
 *
 * In English: Redirects guests to the login page.
 */
//page réservée aux personnes connectées
// c'est un confort pour l'affichage : la vraie sécurité est vérifiée par l'API
import {Navigate, useLocation} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import {CLIENT_PATHS} from "../routes/path";

// Garde les pages réservées aux personnes connectées (Mon compte, Merci). Pendant que AuthContext
// demande « qui est connecté ? » à l'API, on affiche « Chargement » ; sinon on renvoie vers la connexion
// en retenant la page demandée, pour y revenir après.
const ProtectedRoute = ({children}) => {
    const {authLoading, isAuthenticated} = useAuth();
    const location = useLocation();

    if (authLoading) return <p className="state">Chargement…</p>;

    if (!isAuthenticated) {
        //on garde l'adresse demandée pour y revenir après la connexion
        return <Navigate to={CLIENT_PATHS.login} replace state={{from: location.pathname + location.search}}/>;
    }
    return children;
};

export default ProtectedRoute;
