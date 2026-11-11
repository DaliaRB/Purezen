/* ===== À DIRE À L'ORAL =====
 * Page réservée aux personnes connectées (comme le formateur). Sinon : redirection vers la connexion.
 * On garde l'adresse demandée (state.from) pour y revenir après la connexion.
 * C'est un CONFORT d'affichage : même sans ce composant, l'API refuserait (401).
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
