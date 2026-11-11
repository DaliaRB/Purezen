/* ===== À DIRE À L'ORAL =====
 * Mise en page commune : lien d'évitement « Aller au contenu » (accessibilité clavier), en-tête, contenu, pied de page, bandeau cookies.
 * Balises sémantiques : header, main, footer, nav (RGAA).
 * ===== */
//mise en page commune : lien d'évitement, en-tête, contenu de la page, pied de page, bandeau cookies
import {Outlet} from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import CookieBanner from "./CookieBanner";

const Layout = () => (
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

export default Layout;
