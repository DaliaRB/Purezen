/*
 * Les deux pages ouvertes depuis un e-mail de la newsletter :
 *   /newsletter/confirmer?token=…        → confirme l’inscription (étape 2 du double consentement)
 *   /newsletter/desinscription?token=…   → efface l’adresse (désinscription en un clic)
 * Un seul composant pour les deux : seuls l’adresse de l’API et les textes changent (prop « mode »).
 * Le jeton est envoyé une seule fois (référence « sent »), même si React lance l’effet deux fois en développement.
 *
 * In English: Landing pages for newsletter confirmation and unsubscribe links.
 */
import {useEffect, useRef, useState} from "react";
import {Link, useSearchParams} from "react-router-dom";
import api, {errorMessage} from "../axios/axiosConfig";
import {CLIENT_PATHS} from "../routes/path";

const MODES = {
    confirm: {path: "/newsletter/confirm", title: "Inscription à la newsletter", tab: "Newsletter confirmée"},
    unsubscribe: {path: "/newsletter/unsubscribe", title: "Désinscription de la newsletter", tab: "Désinscription"},
};

// Une seule page pour deux liens d'e-mail : la prop « mode » choisit l'adresse de l'API et les textes.
const NewsletterLink = ({mode}) => {
    const [params] = useSearchParams();
    const [state, setState] = useState({status: "loading", text: "Un instant…"});
    const sent = useRef(false);
    const {path, title, tab} = MODES[mode];

    useEffect(() => {
        if (sent.current) return;
        sent.current = true;
        api.post(path, {token: params.get("token") || ""})
            .then((r) => setState({status: "ok", text: r.data.message}))
            .catch((err) => setState({status: "error", text: errorMessage(err)}));
    }, [params, path]);

    return (
        <div className="auth">
            <title>{`${tab} · Pure Zen`}</title>
            <h1>{title}</h1>
            <p className={state.status === "loading" ? "state" : `message ${state.status === "ok" ? "message--ok" : "message--error"}`}
               role="status">{state.text}</p>
            <p><Link to={CLIENT_PATHS.catalogue} className="button">Voir le catalogue</Link></p>
        </div>
    );
};

export default NewsletterLink;
