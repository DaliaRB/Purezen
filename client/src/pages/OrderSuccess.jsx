/*
 * La page « Merci » après le paiement. Elle vide le panier.
 * Le statut de la commande est changé par le serveur, pas par cette page.
 *
 * In English: Thank-you page after payment; empties the cart.
 */
import {useEffect} from "react";
import {Link} from "react-router-dom";
import {useCart} from "../context/CartContext";
import {CLIENT_PATHS} from "../routes/path";

// La page « Merci » après le paiement. Elle vide le panier.
// C’est le webhook, côté serveur, qui passe la commande en payée.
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

