/*
 * Le bandeau qui demande de confirmer son adresse e-mail.
 * Le bouton permet de recevoir un nouveau lien.
 *
 * In English: Banner asking the customer to confirm their e-mail address, with a resend button.
 */
import {useState} from "react";
import api, {errorMessage} from "../axios/axiosConfig";
import {useAuth} from "../context/AuthContext";

// Affiché dans « Mon compte » et dans le panier tant que l'adresse n'est pas confirmée.
// Il lit l'utilisateur dans AuthContext (email_verified) ; le bouton appelle POST /auth/resend-verification.
const EmailNotice = () => {
    const {user} = useAuth();
    const [message, setMessage] = useState({text: "", ok: true});
    const [sending, setSending] = useState(false);

    if (!user || user.email_verified) return null;

    const resend = async () => {
        setSending(true);
        try {
            const r = await api.post("/auth/resend-verification");
            setMessage({text: r.data.message, ok: true});
        } catch (err) {
            setMessage({text: errorMessage(err), ok: false});
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="email-notice">
            <p><strong>Confirmez votre adresse e-mail pour pouvoir commander.</strong> Un lien vous a été envoyé à {user.email} (valable 24 heures).</p>
            <button type="button" className="link-button" onClick={resend} disabled={sending}>
                {sending ? "Envoi…" : "Renvoyer l’e-mail"}
            </button>
            {message.text && <p className={`message ${message.ok ? "message--ok" : "message--error"}`} role="status">{message.text}</p>}
        </div>
    );
};

export default EmailNotice;
