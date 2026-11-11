/* ===== À DIRE À L’ORAL =====
 * La mise en page commune à toutes les pages : le lien « Aller au contenu », l’en-tête, la page, le pied de page et le bandeau cookies.
 * Des balises qui ont du sens (header, main, footer) : un lecteur d’écran s’y retrouve tout de suite.
 *
 * In English: Common page layout: skip link, header, main content, footer, cookie banner.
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
