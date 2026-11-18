/*
 * La mise en page commune à toutes les pages : lien d’évitement, en-tête, contenu, pied de page, bandeau cookies.
 * React Router change la page sans recharger le navigateur : la position de défilement resterait celle de la page
 * précédente (on arrivait sur une fiche produit déjà en bas). À chaque nouvelle adresse, on remonte donc en haut.
 *
 * In English: Shared layout; scrolls back to the top when the page (pathname) changes.
 */
//mise en page commune : lien d'évitement, en-tête, contenu de la page, pied de page, bandeau cookies
import {useEffect} from "react";
import {Outlet, useLocation} from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import CookieBanner from "./CookieBanner";

// La mise en page commune. <Outlet/> est l'endroit où React Router affiche la page demandée.
const Layout = () => {
    const {pathname, hash} = useLocation();

    //nouvelle page → en haut. Seul le chemin compte : changer un filtre du catalogue (?material=…) ne fait pas remonter,
    //et un lien vers une ancre (/#pieces) laisse la page d'accueil descendre jusqu'à la section
    useEffect(() => {
        if (!hash) window.scrollTo(0, 0);
    }, [pathname, hash]);

    return (
        <>
            <a className="skip-link" href="#contenu">Aller au contenu</a>
            <Header/>
            <main id="contenu" tabIndex={-1}>
                <Outlet/>
            </main>
            <Footer/>
            <CookieBanner/>
        </>
    );
};

export default Layout;
