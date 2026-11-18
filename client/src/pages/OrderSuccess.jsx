/*
 * La page « Merci » après le paiement. Je vide le panier en arrivant.
 * Le vrai changement de statut se fait côté serveur, quand Stripe envoie son webhook.
 *
 * In English: Thank-you page after payment; empties the cart.
 */
//retour de Stripe après le paiement : on vide le panier
// (la commande passe en « PAID » quand Stripe prévient l'API par le webhook)
import {useEffect} from "react";
import {Link} from "react-router-dom";
import {useCart} from "../context/CartContext";
import {CLIENT_PATHS} from "../routes/path";

// La page « Merci » où Stripe renvoie après le paiement. Elle vide le panier.
// Attention : ce n'est PAS elle qui passe la commande en « Payée » — c'est le webhook, côté serveur.
const OrderSuccess = () => {
    const {clearCart} = useCart();

    //à l'arrivée sur la page : clearCart ne change jamais (useCallback), donc l'effet ne tourne qu'une fois
    useEffect(() => {
        clearCart();
    }, [clearCart]);

    return (
        <div className="empty">
            <title>Merci pour votre commande · Pure Zen</title>
            <h1>Merci pour votre commande</h1>
            <p>Votre paiement a bien été transmis. Vous pouvez suivre votre commande dans votre compte.</p>
            <Link to={CLIENT_PATHS.myOrders} className="button">Mes commandes</Link>
        </div>
    );
};

export default OrderSuccess;

