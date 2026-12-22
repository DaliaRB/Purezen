/*
 * Les pages légales. Mentions légales, confidentialité et conditions de vente.
 *
 * In English. Legal pages. Legal notice, privacy policy and terms of sale.
 */
import {CONTACT_EMAIL, HOST_INFO, IS_DEMO, PUBLISHER} from "../utils/site";

//pages légales, RGPD. Site fictif réalisé pendant une formation
export const LegalNotice = () => (
    <article className="legal">
        <title>Mentions légales · Pure Zen</title>
        <h1>Mentions légales</h1>
        <p>Pure Zen est un site fictif réalisé par {PUBLISHER} dans le cadre de la formation Développeur web et
            web mobile (La Plateforme, Toulon). Aucun produit n’est réellement vendu.</p>
        <h2>Contact</h2>
        <p>Responsable de la publication : {PUBLISHER}. E-mail : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
        <h2>Hébergement</h2>
        <p>{HOST_INFO || "Le site fonctionne en local pendant la formation (Docker). Aucun hébergeur public."}</p>
        <h2>Photos</h2>
        <p>Photos d’illustration utilisées uniquement pour ce projet de formation.</p>
        <p>Photos des meubles et des pièces : Unsplash, sous licence Unsplash (utilisation gratuite). Merci notamment à
            Jenna Duxbury (Lit bébé Mori), Gildásio Filho (Fauteuil Niwa), feey (Calathea et Fougère Shida), José Ángel Ríos (Panier Neko),
            Lucian Alexe (Plante araignée Orizuru), T, @t0nn (Palmier Yashi), Annie Spratt (Paravent Take) et Leanna Cushman (Meuble TV Hikui).</p>
    </article>
);

// La politique de confidentialité, RGPD. Données gardées, pourquoi, cookie, paiement, vos droits.
export const Privacy = () => (
    <article className="legal">
        <title>Confidentialité · Pure Zen</title>
        <h1>Politique de confidentialité</h1>
        <h2>Données collectées</h2>
        <p>Pour créer un compte : nom, prénom, e-mail et mot de passe (enregistré haché, jamais en clair). Pour une
            commande : l’adresse de livraison. Rien d’autre.</p>
        {IS_DEMO && <p>Ce site est une démonstration : utilisez une adresse de livraison inventée.</p>}
        <h2>Pourquoi</h2>
        <p>Pour vous connecter et traiter vos commandes. Les connexions et les actions de l’administrateur sont notées
            dans un journal de sécurité (date, e-mail, adresse IP).</p>
        <h2>Combien de temps</h2>
        <p>Votre compte est gardé jusqu’à ce que vous le supprimiez. Le journal de sécurité est effacé après 6 mois et les
            sauvegardes après 14 jours.</p>
        <h2>Cookies</h2>
        <p>Un seul cookie, nécessaire : il vous garde connecté (httpOnly, 1 jour). Aucun cookie publicitaire ni de
            mesure d’audience. Le panier est gardé dans votre navigateur.</p>
        <h2>Paiement</h2>
        <p>Le paiement se fait sur la page de Stripe : Pure Zen ne voit ni n’enregistre jamais votre numéro de carte.</p>
        <h2>Vos droits</h2>
        <p>Vous pouvez corriger vos informations ou supprimer votre compte à tout moment depuis « Mon compte » : vos données
            personnelles sont effacées, vos commandes sont gardées sans lien avec vous (obligation comptable).</p>
        <p>Le responsable de vos données est {PUBLISHER}. Pour une question ou une demande : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            Vous pouvez aussi vous adresser à la CNIL (cnil.fr).</p>
    </article>
);

// Les conditions générales de vente, site fictif, paiement en mode test.
export const Terms = () => (
    <article className="legal">
        <title>Conditions générales de vente · Pure Zen</title>
        <h1>Conditions générales de vente</h1>
        <p>Site fictif : aucune commande n’est réellement livrée et aucun argent n’est débité (Stripe en mode test).</p>
        <h2>Prix</h2>
        <p>Les prix sont indiqués en euros, toutes taxes comprises. Le prix payé est celui affiché au moment de la
            commande.</p>
        <h2>Rétractation</h2>
        <p>Comme pour tout achat à distance, vous disposez de 14 jours pour changer d’avis.</p>
    </article>
);
