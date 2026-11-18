/*
 * « Mes informations » : le client lit et corrige son nom, son prénom, son adresse et son téléphone.
 * L'e-mail est affiché mais ne se modifie pas ici (c'est l'identifiant de connexion).
 * Après l'enregistrement, je mets à jour l'utilisateur du contexte : le « Bonjour » de l'en-tête change tout de suite.
 * L'API revérifie tout : le contrôle dans le navigateur n'est qu'un confort.
 *
 * In English: Profile form (name, address, phone) with server-side validation.
 */
import {useEffect, useState} from "react";
import api, {errorMessage} from "../axios/axiosConfig";
import {useAuth} from "../context/AuthContext";

const EMPTY = {first_name: "", last_name: "", address: "", phone: ""};

// « Mes informations » : charge le profil (GET /users/me), le met dans le formulaire, puis l'enregistre
// (PATCH /users/me). Après l'enregistrement, on met à jour AuthContext : le « Bonjour » de l'en-tête change tout de suite.
const ProfileForm = () => {
    const {user, setUser} = useAuth();
    const [form, setForm] = useState(EMPTY);
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState({text: "", ok: true});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        api.get("/users/me")
            .then(({data}) => {
                //null → "" : un champ de formulaire React doit toujours avoir une valeur texte
                setForm({first_name: data.first_name, last_name: data.last_name, address: data.address || "", phone: data.phone || ""});
                setEmail(data.email);
            })
            .catch((err) => setMessage({text: errorMessage(err), ok: false}));
    }, []);

    const handleChange = (e) => setForm({...form, [e.target.name]: e.target.value});

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const {data} = await api.patch("/users/me", form);
            setUser({...user, first_name: data.first_name, last_name: data.last_name});
            setMessage({text: "Vos informations sont enregistrées.", ok: true});
        } catch (err) {
            setMessage({text: errorMessage(err), ok: false});
        } finally {
            setSaving(false);
        }
    };

    return (
        <form className="form form--grid profile" onSubmit={handleSubmit}>
            {message.text && <p className={`span-2 message ${message.ok ? "message--ok" : "message--error"}`} role="status">{message.text}</p>}
            <label>Prénom<input name="first_name" value={form.first_name} onChange={handleChange} maxLength={60} autoComplete="given-name" required/></label>
            <label>Nom<input name="last_name" value={form.last_name} onChange={handleChange} maxLength={60} autoComplete="family-name" required/></label>
            <label>E-mail<input value={email} readOnly aria-describedby="email-note"/></label>
            <label>Téléphone (facultatif)<input name="phone" type="tel" value={form.phone} onChange={handleChange} maxLength={20} autoComplete="tel"/></label>
            <label className="span-2">Adresse de livraison (facultatif)
                <textarea name="address" rows="2" value={form.address} onChange={handleChange} maxLength={255} autoComplete="street-address"/>
            </label>
            <p id="email-note" className="span-2 note">L’e-mail sert à vous connecter : il ne se modifie pas ici. L’adresse sera proposée au moment de commander.</p>
            <div><button type="submit" className="button" disabled={saving}>{saving ? "Enregistrement…" : "Enregistrer"}</button></div>
        </form>
    );
};

export default ProfileForm;
