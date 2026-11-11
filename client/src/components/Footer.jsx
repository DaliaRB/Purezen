/* ===== À DIRE À L'ORAL =====
 * Pied de page du Figma (composant « 7. Pied de page ») : logo rond, signature, liens boutique et liens légaux
 * (mentions, confidentialité, CGV : obligations RGPD et vente à distance), puis le copyright sous un filet.
 * ===== */
import {Link} from "react-router-dom";
import {CLIENT_PATHS} from "../routes/path";

const Footer = () => (
    <footer className="footer">
        <div className="footer__cols">
            <div className="footer__brand">
                <img src="/images/logo/pure-zen-rond.png" alt="" width="80" height="80"/>
                {/*nom de marque, pas un titre : de simples blocs de texte*/}
                <span className="footer__name">Pure Zen</span>
                <span className="footer__tagline">A Japandi lifestyle</span>
                <p className="footer__sign">Du mobilier Japandi, simple et durable, dont vous connaissez l’origine.</p>
            </div>
            <nav aria-label="Boutique">
                <p className="footer__title">Boutique</p>
                <Link to={CLIENT_PATHS.catalogue}>Catalogue</Link>
                <Link to={`${CLIENT_PATHS.home}#pieces`}>Pièces à vivre</Link>
                <Link to={CLIENT_PATHS.myOrders}>Mon compte</Link>
                <Link to={CLIENT_PATHS.cart}>Panier</Link>
            </nav>
            <nav aria-label="Informations">
                <p className="footer__title">Informations</p>
                <Link to={CLIENT_PATHS.legal}>Mentions légales</Link>
                <Link to={CLIENT_PATHS.privacy}>Confidentialité</Link>
                <Link to={CLIENT_PATHS.terms}>CGV</Link>
            </nav>
        </div>
        <p className="footer__copy">© 2026 Pure Zen — projet de formation DWWM (site fictif)</p>
    </footer>
);

export default Footer;
