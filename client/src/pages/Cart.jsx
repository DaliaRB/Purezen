/*
 * Le panier, puis la commande.
 * J’envoie seulement les id et les quantités : jamais les prix, que l’API relit en base.
 * Il faut être connecté, donner une adresse et accepter les CGV. Ensuite, le client part sur la page de paiement de Stripe.
 *
 * In English: Cart page and checkout start (redirects to Stripe).
 */
//panier + commande : on envoie seulement les id et quantités, l'API relit les prix et renvoie l'adresse de paiement Stripe
import {useEffect, useState} from "react";
import {Link, useNavigate} from "react-router-dom";
import api, {errorMessage} from "../axios/axiosConfig";
import {useAuth} from "../context/AuthContext";
import {useCart} from "../context/CartContext";
import {formatPrice} from "../utils/format";
import EmailNotice from "../components/EmailNotice";
import {CLIENT_PATHS, productPath} from "../routes/path";

// Le panier : quantités, total, adresse (proposée depuis « Mes informations »), CGV, puis « Passer commande ».
// handleOrder envoie seulement les id et quantités à POST /orders ; l'API répond avec l'adresse de la page Stripe
// et on y redirige le navigateur. Le bouton est désactivé tant que l'adresse e-mail n'est pas confirmée.
const Cart = () => {
    const {items, updateQuantity, removeFromCart, total} = useCart();
    const {isAuthenticated, user} = useAuth();
    const navigate = useNavigate();
    const [address, setAddress] = useState("");
    const [acceptTerms, setAcceptTerms] = useState(false);
    const [error, setError] = useState("");
    const [sending, setSending] = useState(false);

    //si le client a enregistré une adresse dans « Mes informations », on la propose (il peut la changer)
    useEffect(() => {
        if (!isAuthenticated) return;
        let active = true;
        api.get("/users/me")
            .then((response) => active && response.data.address && setAddress((current) => current || response.data.address))
            .catch(() => {}); //pas d'adresse enregistrée : le champ reste vide
        return () => {
            active = false;
        };
    }, [isAuthenticated]);

    if (items.length === 0) {
        return (
            <div className="empty">
                <title>Panier · Pure Zen</title>
                <h1>Votre panier est vide</h1>
                <Link to={CLIENT_PATHS.catalogue} className="button">Voir le catalogue</Link>
            </div>
        );
    }

    const handleOrder = async (e) => {
        e.preventDefault();
        setError("");
        //vérifications côté navigateur (confort) ; l'API revérifie tout
        if (address.trim().length < 10) return setError("Indiquez une adresse de livraison complète.");
        if (!acceptTerms) return setError("Vous devez accepter les conditions générales de vente.");

        setSending(true);
        try {
            const response = await api.post("/orders", {
                items: items.map((i) => ({product_id: i.product_id, quantity: i.quantity})),
                shipping_address: address.trim(),
            });
            //on quitte le site pour la page de paiement sécurisée de Stripe
            window.location.assign(response.data.checkout_url);
        } catch (err) {
            setError(errorMessage(err, "Le paiement est indisponible pour le moment. Réessayez plus tard."));
            setSending(false);
        }
    };

    return (
        <div className="cart">
            <title>Panier · Pure Zen</title>
            <h1>Panier</h1>
            <ul className="cart__list">
                {items.map((item) => (
                    <li key={item.product_id} className="cart__item">
                        <img src={item.image_url} alt={item.image_alt} width="96" height="123"/>
                        <div>
                            <Link to={productPath(item.product_id)}>{item.name}</Link>
                            <p>{formatPrice(item.price)}</p>
                        </div>
                        <label>Quantité
                            <input type="number" min="1" max={Math.min(item.stock, 10)} value={item.quantity}
                                   onChange={(e) => updateQuantity(item.product_id, Number(e.target.value) || 1)}/>
                        </label>
                        <button type="button" className="link-button" onClick={() => removeFromCart(item.product_id)}>
                            Retirer<span className="sr-only"> {item.name}</span>
                        </button>
                    </li>
                ))}
            </ul>
            <p className="cart__total">Total : <strong>{formatPrice(total)}</strong></p>
            <p className="note">Aucune donnée bancaire n’est demandée ni enregistrée sur Pure Zen : le paiement se fait
                sur la page sécurisée de Stripe (mode test).</p>

            {!isAuthenticated ? (
                <p>
                    <button type="button" className="button"
                            onClick={() => navigate(CLIENT_PATHS.login, {state: {from: CLIENT_PATHS.cart}})}>
                        Se connecter pour commander
                    </button>
                </p>
            ) : (
                <form className="form" onSubmit={handleOrder} noValidate>
                    <EmailNotice/>
                    <label htmlFor="adresse">Adresse de livraison</label>
                    <textarea id="adresse" rows="3" maxLength={255} value={address}
                              onChange={(e) => setAddress(e.target.value)} required/>
                    <div className="checkbox">
                        <input id="cgv" type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)}/>
                        <label htmlFor="cgv">J’accepte les conditions générales de vente</label>
                        <Link to={CLIENT_PATHS.terms}>(les lire)</Link>
                    </div>
                    {error && <p className="message message--error" role="alert">{error}</p>}
                    {/*adresse pas encore confirmée : l'API refuserait la commande (403), on l'indique avant*/}
                    <button type="submit" className="button" disabled={sending || !user?.email_verified}>
                        {sending ? "Redirection vers le paiement…" : "Passer commande et payer"}
                    </button>
                </form>
            )}
        </div>
    );
};

export default Cart;

/* En résumé : le navigateur prépare la commande, mais c’est le serveur qui fixe le prix. */
