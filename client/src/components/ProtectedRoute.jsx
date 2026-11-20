/*
 * Garde les pages réservées aux personnes connectées.
 *
 * In English: Redirects guests to the login page.
 */
import {Navigate, useLocation} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import {CLIENT_PATHS} from "../routes/path";

// Si personne n’est connecté, renvoie vers la connexion,
// en gardant la page demandée pour y revenir ensuite.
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
