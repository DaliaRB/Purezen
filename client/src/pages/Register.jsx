/*
 * La page d’inscription. Je vérifie les champs pour aider la personne, et l’API revérifie tout.
 * La case de confidentialité est obligatoire.
 *
 * In English. Registration form with helpful checks before sending.
 */
import {useState} from "react";
import {Link, useLocation, useNavigate} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import {errorMessage} from "../axios/axiosConfig";
import {CLIENT_PATHS} from "../routes/path";
import PasswordInput from "../components/PasswordInput";

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,64}$/;

// L'inscription. On vérifie les champs dans le navigateur pour aider la personne, messages sous chaque champ
// puis register() d'AuthContext appelle l'API, qui revérifie tout et envoie l'e-mail de confirmation.
const Register = () => {
    const {register} = useAuth();
    const [sending, setSending] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const [formData, setFormData] = useState({last_name: "", first_name: "", email: "", password: "", rgpd_consent: false, website: ""});
    const [errors, setErrors] = useState({});
    const [apiError, setApiError] = useState("");

    const handleChange = (e) => {
        const {name, type, checked, value} = e.target;
        setFormData({...formData, [name]: type === "checkbox" ? checked : value});
    };

    const validate = () => {
        const found = {};
        if (!formData.last_name.trim()) found.last_name = "Indiquez votre nom.";
        if (!formData.first_name.trim()) found.first_name = "Indiquez votre prénom.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) found.email = "Adresse e-mail invalide.";
        if (!PASSWORD_RULE.test(formData.password)) found.password = "12 caractères minimum, avec une majuscule, une minuscule, un chiffre et un caractère spécial.";
        if (!formData.rgpd_consent) found.rgpd_consent = "Vous devez accepter la politique de confidentialité.";
        return found;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError("");
        const found = validate();
        setErrors(found);
        if (Object.keys(found).length > 0) return;
        setSending(true);
        try {
            await register(formData);
            navigate(location.state?.from || CLIENT_PATHS.myOrders);
        } catch (err) {
            setApiError(errorMessage(err, "Inscription impossible."));
            setSending(false);
        }
    };

    //un champ avec son message d'erreur relié, aria-describedby, pour les lecteurs d'écran
    const field = (name, label, type = "text", autoComplete) => (
        <>
            <label htmlFor={name}>{label}</label>
            {/*mot de passe. Même champ, avec le bouton « Afficher / Masquer »*/}
            {type === "password" ? (
                <PasswordInput id={name} name={name} autoComplete={autoComplete} value={formData[name]}
                               onChange={handleChange} aria-invalid={Boolean(errors[name])}
                               aria-describedby={errors[name] ? `${name}-erreur` : undefined}/>
            ) : (
                <input id={name} name={name} type={type} autoComplete={autoComplete} value={formData[name]}
                       onChange={handleChange} aria-invalid={Boolean(errors[name])}
                       aria-describedby={errors[name] ? `${name}-erreur` : undefined}/>
            )}
            {errors[name] && <p id={`${name}-erreur`} className="field-error">{errors[name]}</p>}
        </>
    );

    return (
        <div className="auth">
            <title>Créer un compte · Pure Zen</title>
            <h1>Créer un compte</h1>
            <form className="form" onSubmit={handleSubmit} noValidate>
                {field("last_name", "Nom", "text", "family-name")}
                {field("first_name", "Prénom", "text", "given-name")}
                {field("email", "E-mail", "email", "email")}
                {field("password", "Mot de passe (12 caractères minimum, majuscule, minuscule, chiffre, caractère spécial)", "password", "new-password")}
                {/*un champ que personne ne voit et que le clavier saute. S'il est rempli, c'est un robot*/}
                <div className="sr-only" aria-hidden="true">
                    <label htmlFor="website">Ne pas remplir</label>
                    <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off"
                           value={formData.website} onChange={handleChange}/>
                </div>
                <div className="checkbox">
                    <input id="rgpd_consent" type="checkbox" name="rgpd_consent" checked={formData.rgpd_consent}
                           onChange={handleChange} aria-describedby={errors.rgpd_consent ? "rgpd-erreur" : undefined}/>
                    <label htmlFor="rgpd_consent">J’accepte la politique de confidentialité</label>
                    <Link to={CLIENT_PATHS.privacy}>(la lire)</Link>
                </div>
                {errors.rgpd_consent && <p id="rgpd-erreur" className="field-error">{errors.rgpd_consent}</p>}
                {apiError && <p className="message message--error" role="alert">{apiError}</p>}
                <button type="submit" className="button" disabled={sending}>{sending ? "Création…" : "Créer mon compte"}</button>
            </form>
            <p>Déjà un compte ? <Link to={CLIENT_PATHS.login}>Se connecter</Link></p>
        </div>
    );
};

export default Register;
