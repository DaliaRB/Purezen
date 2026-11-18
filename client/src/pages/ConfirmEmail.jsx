/*
 * La page ouverte par le lien de l’e-mail : /confirmer-email?token=…
 * Elle envoie le jeton à l’API (POST /auth/verify-email) et affiche le résultat.
 * Si la personne est connectée, on met à jour l’utilisateur du contexte : le bandeau disparaît tout de suite.
 * Le jeton ne sert qu’une fois : on garde le résultat dans une référence pour ne pas l’envoyer deux fois.
 *
 * In English: Landing page of the confirmation link.
 */
import {useEffect, useRef, useState} from "react";
import {Link, useSearchParams} from "react-router-dom";
import api, {errorMessage} from "../axios/axiosConfig";
import {useAuth} from "../context/AuthContext";
import {CLIENT_PATHS} from "../routes/path";

// La page ouverte par le lien de l'e-mail d'inscription : elle lit le jeton dans l'URL
// et l'envoie à POST /auth/verify-email.
const ConfirmEmail = () => {
    const [params] = useSearchParams();
    const {user, setUser} = useAuth();
    const [state, setState] = useState({status: "loading", text: "Confirmation de votre adresse…"});
    const sent = useRef(false);

    useEffect(() => {
        if (sent.current) return; //en développement, React lance l’effet deux fois : un seul envoi
        sent.current = true;
        api.post("/auth/verify-email", {token: params.get("token") || ""})
            .then((r) => setState({status: "ok", text: r.data.message}))
            .catch((err) => setState({status: "error", text: errorMessage(err)}));
    }, [params]);

    //adresse confirmée : on met à jour la personne connectée (si elle l’est)
    useEffect(() => {
        if (state.status === "ok" && user && !user.email_verified) setUser({...user, email_verified: true});
    }, [state.status, user, setUser]);

    return (
        <div className="auth">
            <title>Confirmer mon adresse · Pure Zen</title>
            <h1>Confirmation de l’adresse e-mail</h1>
            <p className={state.status === "loading" ? "state" : `message ${state.status === "ok" ? "message--ok" : "message--error"}`}
               role="status">{state.text}</p>
            {state.status === "ok" && <p><Link to={CLIENT_PATHS.catalogue} className="button">Voir le catalogue</Link></p>}
            {state.status === "error" && <p><Link to={CLIENT_PATHS.myOrders}>Aller à mon compte pour demander un nouvel e-mail</Link></p>}
        </div>
    );
};

export default ConfirmEmail;
