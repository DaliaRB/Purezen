/*
 * Le panier, puis la commande.
 * J’envoie seulement les id et les quantités : jamais les prix, que l’API relit en base.
 * Il faut être connecté, donner une adresse et accepter les CGV. Ensuite, le client part sur la page de paiement de Stripe.
 * Mise en page de ma maquette Figma : les articles à gauche (photo, nom, matériau, « − 1 + », Retirer, prix),
 * le récapitulatif à droite (total TTC, commande, mention sur le paiement).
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
import QuantityStepper from "../components/QuantityStepper";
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

    const count = items.reduce((n, i) => n + i.quantity, 0);

    return (
        <div className="cart">
            <title>Panier · Pure Zen</title>
            <h1 className="page-title">Votre panier</h1>
            <p className="cart__count">{count} article{count > 1 ? "s" : ""} · gardés dans votre navigateur</p>

            {/*comme la maquette Figma : les articles à gauche, le récapitulatif à droite (en dessous sur téléphone)*/}
            <div className="cart__layout">
                <ul className="cart__list">
                    {items.map((item) => (
                        <li key={item.product_id} className="cart__item">
                            <img src={item.image_url} alt={item.image_alt} width="120" height="150"/>
                            <div className="cart__info">
                                <Link to={productPath(item.product_id)} className="cart__name">{item.name}</Link>
                                {/*matériau et dimensions : gardés dans le panier depuis le 18/11 (absents des anciens paniers)*/}
                                {(item.material || item.dimensions) &&
                                    <p className="cart__meta">{[item.material, item.dimensions].filter(Boolean).join(" · ")}</p>}
                                <QuantityStepper id={`quantite-${item.product_id}`} value={item.quantity} max={item.stock}
                                                 onChange={(n) => updateQuantity(item.product_id, n)} label={item.name}/>
                                <button type="button" className="link-button" onClick={() => removeFromCart(item.product_id)}>
                                    Retirer<span className="sr-only"> {item.name}</span>
                                </button>
                            </div>
                            <p className="cart__price">{formatPrice(item.price * item.quantity)}</p>
                        </li>
                    ))}
                </ul>

                <aside className="cart__summary" aria-labelledby="recapitulatif">
                    <h2 id="recapitulatif">Récapitulatif</h2>
                    <p className="cart__total"><span>Total TTC</span> <strong>{formatPrice(total)}</strong></p>

                    {!isAuthenticated ? (
                        <button type="button" className="button"
                                onClick={() => navigate(CLIENT_PATHS.login, {state: {from: CLIENT_PATHS.cart}})}>
                            Se connecter pour commander
                        </button>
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
                    <p className="note">{!isAuthenticated && "Connexion demandée pour commander. "}Aucune donnée bancaire n’est demandée ni enregistrée sur Pure Zen : le paiement se fait sur la page sécurisée de Stripe (mode test).</p>
                </aside>
            </div>
        </div>
    );
};

export default Cart;

/* En résumé : le navigateur prépare la commande, mais c’est le serveur qui fixe le prix. */
