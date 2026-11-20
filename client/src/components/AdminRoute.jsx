/*
 * Garde la page d’administration : il faut être connecté et admin.
 *
 * In English: Lets only administrators reach the admin page.
 */
import {Navigate} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import {CLIENT_PATHS} from "../routes/path";

// Garde la page d'administration : pas connecté → page de connexion ; connecté mais pas admin → accueil.
// C'est un confort d'affichage : la vraie protection est dans l'API (authorizeRoles), qui refuse toute requête non admin.
const AdminRoute = ({children}) => {
    const {authLoading, isAuthenticated, isAdmin} = useAuth();

    if (authLoading) return <p className="state">Chargement…</p>;
    if (!isAuthenticated) return <Navigate to={CLIENT_PATHS.login} replace/>;
    if (!isAdmin) return <Navigate to={CLIENT_PATHS.home} replace/>;
    return children;
};

export default AdminRoute;
