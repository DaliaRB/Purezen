/* ===== À DIRE À L'ORAL =====
 * Page réservée à l'admin (comme le formateur) : pas connecté → connexion ; pas admin → accueil.
 * La vraie protection est côté API (authorizeRoles) : un client qui forcerait l'adresse recevrait 403.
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
