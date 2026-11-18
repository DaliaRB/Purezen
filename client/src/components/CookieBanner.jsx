/*
 * Le bandeau cookies. Je n’utilise qu’un cookie, celui de la connexion, qui est nécessaire : je dois informer, pas demander d’accord.
 * Le choix « J’ai compris » est gardé dans le navigateur.
 *
 * In English: Cookie banner: informs that only the necessary login cookie is used.
 */
//bandeau d'information RGPD : un seul cookie, nécessaire (la connexion) → pas besoin de consentement,
// mais on informe le visiteur ; son choix « J'ai compris » est gardé dans le navigateur
import {useState} from "react";
import {Link} from "react-router-dom";
import {CLIENT_PATHS} from "../routes/path";

const KEY = "purezen-cookies-info";

// Le bandeau d'information sur les cookies. Le site n'utilise qu'un cookie nécessaire (la connexion) :
// pas besoin de demander un consentement, on informe seulement. « J'ai compris » est retenu dans le localStorage.
const CookieBanner = () => {
    const [visible, setVisible] = useState(() => localStorage.getItem(KEY) !== "ok");

    if (!visible) return null;

    const close = () => {
        localStorage.setItem(KEY, "ok");
        setVisible(false);
    };

    return (
        <div className="cookie-banner" role="region" aria-label="Information sur les cookies">
            <p className="cookie-banner__title">Cookies : seulement l’essentiel</p>
            <p>Pure Zen n’utilise qu’un cookie nécessaire : celui qui vous garde connecté. Aucun cookie publicitaire,
                aucun suivi. Votre panier reste dans votre navigateur. <Link to={CLIENT_PATHS.privacy}>En savoir
                    plus</Link></p>
            <button type="button" className="button" onClick={close}>J’ai compris</button>
        </div>
    );
};

export default CookieBanner;
