/* ===== À DIRE À L’ORAL =====
 * Si personne n’est connecté, je renvoie vers la connexion, en gardant la page demandée pour y revenir ensuite.
 * C’est un confort pour l’utilisateur : la vraie sécurité est dans l’API.
 *
 * In English: Redirects guests to the login page.
 * ===== */
//comme le prof : page réservée aux personnes connectées
// c'est un confort pour l'affichage : la vraie sécurité est vérifiée par l'API
import {Navigate, useLocation} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import {CLIENT_PATHS} from "../routes/path";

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
