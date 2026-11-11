/* ===== À DIRE À L'ORAL =====
 * Page de retour après le paiement Stripe : on vide le panier.
 * La commande passe en PAID quand Stripe prévient l'API (webhook), pas grâce à cette page.
 * ===== */
//retour de Stripe après le paiement : on vide le panier
// (la commande passe en « PAID » quand Stripe prévient l'API par le webhook)
import {useEffect} from "react";
import {Link} from "react-router-dom";
import {useCart} from "../context/CartContext";
import {CLIENT_PATHS} from "../routes/path";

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

