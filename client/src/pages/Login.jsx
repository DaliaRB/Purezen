/*
 * La connexion. En cas d’erreur, le message reste neutre, comme dans l’API.
 * Après la connexion, je renvoie la personne vers la page qu’elle voulait voir.
 *
 * In English: Login page.
 */
//page de connexion
import {useState} from "react";
import {Link, useLocation, useNavigate} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import {errorMessage} from "../axios/axiosConfig";
import {CLIENT_PATHS} from "../routes/path";
import PasswordInput from "../components/PasswordInput";

// La connexion : le formulaire appelle login() d'AuthContext (POST /auth/login), puis renvoie vers la page
// qui était demandée, sinon « Mon compte » (ou l'administration pour un admin).
const Login = () => {
    const {login} = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [formData, setFormData] = useState({email: "", password: ""});
    const [error, setError] = useState("");

    const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        if (!formData.email || !formData.password) return setError("Email et mot de passe obligatoires.");
        try {
            const data = await login(formData);
            //retour à la page demandée, sinon admin ou mes commandes
            const from = location.state?.from;
            navigate(from || (data.user.role === "ADMIN" ? CLIENT_PATHS.admin : CLIENT_PATHS.myOrders));
        } catch (err) {
            setError(errorMessage(err, "Connexion impossible."));
        }
    };

    return (
        <div className="auth">
            <title>Connexion · Pure Zen</title>
            <h1>Connexion</h1>
            <form className="form" onSubmit={handleSubmit} noValidate>
                <label htmlFor="email">E-mail</label>
                <input id="email" name="email" type="email" autoComplete="email"
                       value={formData.email} onChange={handleChange} required/>
                <label htmlFor="password">Mot de passe</label>
                <PasswordInput id="password" name="password" autoComplete="current-password"
                               value={formData.password} onChange={handleChange} required/>
                {error && <p className="message message--error" role="alert">{error}</p>}
                <button type="submit" className="button">Se connecter</button>
            </form>
            <p>Pas encore de compte ? <Link to={CLIENT_PATHS.register} state={location.state}>Créer un compte</Link></p>
        </div>
    );
};

export default Login;
