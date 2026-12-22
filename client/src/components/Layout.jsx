/*
 * La mise en page commune à toutes les pages. En-tête, contenu, pied de page et bandeau cookies.
 *
 * In English. Shared layout. Scrolls back to the top when the page, pathname, changes.
 */
import {useEffect} from "react";
import {Outlet, useLocation} from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import CookieBanner from "./CookieBanner";
import DemoBanner from "./DemoBanner";

// La mise en page commune. <Outlet/> est l'endroit où React Router affiche la page demandée.
const Layout = () => {
    const {pathname, hash} = useLocation();

    //nouvelle page → en haut. Seul le chemin compte. Changer un filtre du catalogue, ?material=…, ne fait pas remonter
    //et un lien vers une ancre, /#pieces, laisse la page d'accueil descendre jusqu'à la section
    useEffect(() => {
        if (!hash) window.scrollTo(0, 0);
    }, [pathname, hash]);

    return (
        <>
            <a className="skip-link" href="#contenu">Aller au contenu</a>
            <DemoBanner/>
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
