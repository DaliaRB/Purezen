/*
 * Mon compte : un message de bienvenue, un résumé, mes commandes avec leur suivi, mes informations,
 * puis « Supprimer mon compte ».
 * La suppression se fait en deux temps, avec une confirmation, parce qu’elle est définitive.
 * Après la suppression, je retourne d’abord à l’accueil, puis j’oublie l’utilisateur ; sinon on était renvoyé vers la connexion.
 *
 * In English: My account page: my orders and account deletion.
 */
//page utilisateur : bienvenue, résumé, mes commandes (suivi), mes informations, supprimer mon compte (RGPD)
import {useEffect, useRef, useState} from "react";
import {Navigate} from "react-router-dom";
import api, {errorMessage} from "../axios/axiosConfig";
import {useAuth} from "../context/AuthContext";
import {formatPrice, STATUS_LABELS} from "../utils/format";
import {CLIENT_PATHS} from "../routes/path";
import OrderSteps from "../components/OrderSteps";
import ProfileForm from "../components/ProfileForm";
import EmailNotice from "../components/EmailNotice";

// Date longue à la française (« 17 novembre 2026 »).
const formatDate = (value) => new Date(value).toLocaleDateString("fr-FR", {day: "numeric", month: "long", year: "numeric"});

// « Mon compte » : bienvenue, bandeau de confirmation d'e-mail, résumé, commandes avec leur suivi,
// « Mes informations » et « Supprimer mon compte » (en deux temps, car c'est définitif).
const MyOrders = () => {
    const {user, setUser} = useAuth();
    const [orders, setOrders] = useState(null);
    const [details, setDetails] = useState({}); //détail des commandes ouvertes, par id
    const [error, setError] = useState("");
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [accountDeleted, setAccountDeleted] = useState(false);
    const deletedRef = useRef(false);

    //quand la page disparaît APRÈS la suppression, on oublie l'utilisateur : on est déjà sur l'accueil,
    //donc ProtectedRoute ne renvoie plus vers /connexion
    useEffect(() => () => {
        if (deletedRef.current) setUser(null);
    }, [setUser]);

    useEffect(() => {
        api.get("/orders/me")
            .then((response) => setOrders(response.data))
            .catch((err) => setError(errorMessage(err)));
    }, []);

    const toggleDetail = async (orderId) => {
        if (details[orderId]) {
            const next = {...details};
            delete next[orderId]; //on referme le détail
            return setDetails(next);
        }
        try {
            const response = await api.get(`/orders/${orderId}`);
            setDetails({...details, [orderId]: response.data});
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    const deleteAccount = async () => {
        try {
            await api.delete("/users/me");
            deletedRef.current = true;
            setAccountDeleted(true); //affiche <Navigate> vers l'accueil (voir plus bas)
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    if (accountDeleted) return <Navigate to={CLIENT_PATHS.home} replace/>;

    return (
        <div className="account">
            <title>Mon compte · Pure Zen</title>
            <p className="eyebrow">Mon compte</p>
            <h1>Bienvenue, {user.first_name}</h1>
            <EmailNotice/>

            {/*résumé : calculé à partir de la liste des commandes (la plus récente est la première)*/}
            {orders?.length > 0 && (
                <div className="summary">
                    <p className="summary__item"><span className="summary__value">{orders.length}</span> commande{orders.length > 1 ? "s" : ""}</p>
                    <p className="summary__item">Dernière commande : <strong>{orders[0].order_number}</strong>, le {formatDate(orders[0].ordered_at)},
                        statut <strong>{STATUS_LABELS[orders[0].status]}</strong></p>
                </div>
            )}

            <h2>Mes commandes</h2>
            {error && <p className="message message--error" role="alert">{error}</p>}
            {orders === null && !error && <p className="state">Chargement…</p>}
            {orders?.length === 0 && <p className="state">Vous n’avez pas encore passé de commande.</p>}

            {orders?.length > 0 && (
                <table className="table">
                    <caption className="sr-only">Mes commandes</caption>
                    <thead>
                    <tr><th scope="col">N°</th><th scope="col">Date</th><th scope="col">Statut</th><th scope="col">Total</th><th scope="col"><span className="sr-only">Détail</span></th></tr>
                    </thead>
                    <tbody>
                    {orders.map((o) => (
                        <tr key={o.order_id}>
                            <td>{o.order_number}</td>
                            <td>{formatDate(o.ordered_at)}</td>
                            <td><OrderSteps status={o.status}/></td>
                            <td>{formatPrice(o.total)}</td>
                            <td>
                                <button type="button" className="link-button" aria-expanded={Boolean(details[o.order_id])}
                                        onClick={() => toggleDetail(o.order_id)}>Détail</button>
                                {details[o.order_id] && (
                                    <ul className="order-lines">
                                        {details[o.order_id].items.map((line) => (
                                            <li key={line.product_id}>{line.quantity} × {line.name} ({formatPrice(line.unit_price)})</li>
                                        ))}
                                    </ul>
                                )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}

            <h2>Mes informations</h2>
            <ProfileForm/>

            <h2>Supprimer mon compte</h2>
            <p>Vos données personnelles seront effacées. Vos commandes restent pour la comptabilité, mais ne sont plus liées
                à vous.</p>
            {!confirmDelete ? (
                <button type="button" className="button button--danger" onClick={() => setConfirmDelete(true)}>
                    Supprimer mon compte
                </button>
            ) : (
                <div className="confirm" role="alertdialog" aria-labelledby="confirm-titre">
                    <p id="confirm-titre"><strong>Êtes-vous sûr(e) ? Cette action est définitive.</strong></p>
                    <button type="button" className="button button--danger" onClick={deleteAccount}>Oui, supprimer</button>
                    <button type="button" className="link-button" onClick={() => setConfirmDelete(false)}>Annuler</button>
                </div>
            )}
        </div>
    );
};

export default MyOrders;

/* En résumé : le client voit seulement ses commandes, corrige ses informations et peut effacer ses données quand il veut. */
