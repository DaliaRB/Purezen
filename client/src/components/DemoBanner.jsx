/*
 * Le bandeau en haut du site quand il est en ligne en mode démo.
 * Le visiteur sait tout de suite que rien n’est vendu et quelle carte de test utiliser.
 *
 * In English. Top banner of the online demo. Nothing is sold, payments use a Stripe test card.
 */
import {IS_DEMO} from "../utils/site";

const DemoBanner = () => IS_DEMO && (
    <p className="demo-banner">
        <strong>Site de démonstration.</strong> Rien n’est vendu ni livré. N’utilisez jamais une vraie carte.
        Carte de test : 4242 4242 4242 4242, une date future et 3 chiffres au choix.
    </p>
);

export default DemoBanner;
