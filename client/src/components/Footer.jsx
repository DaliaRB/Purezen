/*
 * Le pied de page, comme dans mon Figma.
 *
 * In English. Site footer with shop and legal links.
 */
import {Link} from "react-router-dom";
import {CLIENT_PATHS} from "../routes/path";
import {CONTACT_EMAIL, IS_DEMO} from "../utils/site";

// Le pied de page de toutes les pages. La marque, les liens et « Nous contacter », dans une balise <address>.
const Footer = () => (
    <footer className="footer">
        <div className="footer__cols">
            <div className="footer__brand">
                <img src="/images/logo/pure-zen-rond.png" alt="" width="80" height="80"/>
                {/*nom de marque, pas un titre. De simples blocs de texte*/}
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
            {/*coordonnées du service client, fictives, comme le site. <address> = contact de la boutique*/}
            <div className="footer__contact">
                <p className="footer__title">Nous contacter</p>
                <address>
                    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                    {/*téléphone et horaires fictifs. Cachés en ligne, personne ne doit appeler*/}
                    {!IS_DEMO && <a href="tel:+33465710000">04 65 71 00 00</a>}
                    {!IS_DEMO && <span>Du lundi au vendredi, de 9 h à 18 h</span>}
                    <span>Pure Zen, 83000 Toulon</span>
                </address>
            </div>
        </div>
        <p className="footer__copy">© 2026 Pure Zen — projet de formation DWWM (site fictif)</p>
    </footer>
);

export default Footer;
