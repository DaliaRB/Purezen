/*
 * Le contexte de connexion : il garde la personne connectée et la partage avec toutes les pages.
 * Au chargement, je demande à l’API « qui est connecté ? » (/auth/me). Le cookie, lui, reste invisible pour le JavaScript.
 *
 * In English: Keeps the logged-in user and shares it with every page.
 */
//l'utilisateur connecté, partagé avec toutes les pages
import {createContext, useContext, useEffect, useState} from "react";
import api from "../axios/axiosConfig";

const AuthContext = createContext();

// Le « fournisseur » de la connexion : il garde l'utilisateur connecté (user) et donne à toutes les pages
// les fonctions register, login et logout. Au chargement du site, il appelle GET /auth/me : le JavaScript
// ne peut pas lire le cookie httpOnly, donc on demande à l'API qui est connecté.
export const AuthProvider = ({children}) => {
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    const register = async (formData) => {
        const response = await api.post("/auth/register", formData);
        setUser(response.data.user); //le cookie est posé par l'API, rien à stocker ici
        return response.data;
    };

    const login = async (formData) => {
        const response = await api.post("/auth/login", formData);
        setUser(response.data.user);
        return response.data;
    };

    const logout = async () => {
        await api.post("/auth/logout");
        setUser(null);
    };

    //au chargement : le cookie est-il encore valide ? (on ne peut pas le lire en JavaScript)
    useEffect(() => {
        const loadCurrentUser = async () => {
            try {
                const response = await api.get("/auth/me");
                setUser(response.data.user);
            } catch {
                setUser(null);
            } finally {
                setAuthLoading(false);
            }
        };
        loadCurrentUser();
    }, []);

    return (
        <AuthContext.Provider value={{
            user,
            setUser,
            authLoading,
            register,
            login,
            logout,
            isAuthenticated: Boolean(user),
            isAdmin: user?.role === "ADMIN",
        }}>
            {children}
        </AuthContext.Provider>
    );
};

// Raccourci pour lire ce contexte dans une page : const {user, isAdmin} = useAuth();
export const useAuth = () => useContext(AuthContext);

/* En résumé : le front sait qui est connecté, mais c’est toujours l’API qui décide des droits. */
