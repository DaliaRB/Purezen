/* ===== À DIRE À L’ORAL =====
 * Pareil que ProtectedRoute, mais en plus il faut être ADMIN ; sinon, retour à l’accueil.
 * Là encore, c’est l’API qui protège vraiment les données.
 *
 * In English: Lets only administrators reach the admin page.
 * ===== */
//comme le prof : page réservée à l'administrateur
import {Navigate} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import {CLIENT_PATHS} from "../routes/path";

const AdminRoute = ({children}) => {
    const {authLoading, isAuthenticated, isAdmin} = useAuth();

    if (authLoading) return <p className="state">Chargement…</p>;
    if (!isAuthenticated) return <Navigate to={CLIENT_PATHS.login} replace/>;
    if (!isAdmin) return <Navigate to={CLIENT_PATHS.home} replace/>;
    return children;
};

export default AdminRoute;
