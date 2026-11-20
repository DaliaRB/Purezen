/*
 * Le contexte de connexion. Il garde la personne connectée et la partage avec toutes les pages.
 *
 * In English. Keeps the logged-in user and shares it with every page.
 */
import {createContext, useContext, useEffect, useState} from "react";
import api from "../axios/axiosConfig";

const AuthContext = createContext();

// Garde la personne connectée et donne register, login et logout à toutes les pages.
// Au chargement, on demande à l’API qui est connecté.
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

    //au chargement. Le cookie est-il encore valide ?, on ne peut pas le lire en JavaScript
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

// Raccourci pour lire ce contexte dans une page. Exemple, const {user, isAdmin} = useAuth();
export const useAuth = () => useContext(AuthContext);
