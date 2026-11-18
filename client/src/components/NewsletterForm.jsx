/*
 * Le petit formulaire « Recevoir la newsletter » du pied de page.
 * RGPD : la case n’est jamais cochée d’avance (le consentement doit être un geste), et rien n’est envoyé
 * tant que la personne n’a pas cliqué sur le lien reçu par e-mail (double consentement, géré par l’API).
 * Le message affiché est toujours le même : on ne révèle pas si l’adresse était déjà inscrite.
 *
 * In English: Newsletter sign-up form (explicit consent, neutral message).
 */
import {useState} from "react";
import {Link} from "react-router-dom";
import api, {errorMessage} from "../axios/axiosConfig";
import {CLIENT_PATHS} from "../routes/path";

// Le formulaire de la newsletter : e-mail + case de consentement → POST /newsletter/subscribe.
// La suite (l'e-mail de confirmation) est gérée par l'API.
const NewsletterForm = () => {
    const [email, setEmail] = useState("");
    const [consent, setConsent] = useState(false);
    const [message, setMessage] = useState({text: "", ok: true});
    const [sending, setSending] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!consent) return setMessage({text: "Cochez la case pour accepter de recevoir la newsletter.", ok: false});
        setSending(true);
        try {
            const r = await api.post("/newsletter/subscribe", {email, consent});
            setMessage({text: r.data.message, ok: true});
            setEmail("");
            setConsent(false);
        } catch (err) {
            setMessage({text: errorMessage(err), ok: false});
        } finally {
            setSending(false);
        }
    };

    return (
        <form className="newsletter" onSubmit={handleSubmit} noValidate>
            <p className="footer__title" id="newsletter-titre">Newsletter</p>
            <p className="newsletter__text">Les nouveaux meubles et nos conseils Japandi, une fois par mois.</p>
            <label htmlFor="newsletter-email" className="sr-only">Adresse e-mail pour la newsletter</label>
            <div className="newsletter__row">
                <input id="newsletter-email" type="email" autoComplete="email" placeholder="Votre e-mail" maxLength={255}
                       value={email} onChange={(e) => setEmail(e.target.value)} required/>
                <button type="submit" className="button" disabled={sending}>{sending ? "…" : "S’inscrire"}</button>
            </div>
            <div className="checkbox newsletter__consent">
                <input id="newsletter-consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)}/>
                <label htmlFor="newsletter-consent">J’accepte de recevoir la newsletter. Désinscription en un clic dans chaque e-mail
                    (<Link to={CLIENT_PATHS.privacy}>confidentialité</Link>).</label>
            </div>
            {message.text && <p className={`message ${message.ok ? "message--ok" : "message--error"}`} role="status">{message.text}</p>}
        </form>
    );
};

export default NewsletterForm;
