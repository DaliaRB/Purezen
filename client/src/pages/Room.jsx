/*
 * La page d’une pièce : son nom, son univers et ses meubles.
 * Une pièce sans meuble affiche « Cette pièce arrive bientôt » au lieu d’une page vide.
 *
 * In English: Room page listing its furniture.
 */
//page pièce : UNE seule page pour les 15 pièces, remplie par l'API (GET /categories/:id)
import {useEffect, useState} from "react";
import {Link, useParams} from "react-router-dom";
import api, {errorMessage} from "../axios/axiosConfig";
import ProductCard from "../components/ProductCard";
import {UNIVERSE_LABELS} from "../utils/format";
import {CLIENT_PATHS} from "../routes/path";

// La page d'une pièce (/pieces/:id) : ses meubles, et un fil d'Ariane cliquable (Accueil / univers / pièce).
const Room = () => {
    const {id} = useParams();
    //la réponse est rangée avec l'id de la pièce qu'elle concerne (voir Product.jsx)
    const [result, setResult] = useState({id: null, room: null, error: ""});

    useEffect(() => {
        let active = true;
        api.get(`/categories/${id}`)
            .then((response) => active && setResult({id, room: response.data, error: ""}))
            .catch((err) => active && setResult({id, room: null, error: errorMessage(err, "Cette pièce est indisponible.")}));
        return () => {
            active = false;
        };
    }, [id]);

    if (result.id !== id) return <p className="state">Chargement…</p>;
    if (result.error) return <p className="message message--error" role="alert">{result.error}</p>;
    const {room} = result;

    return (
        <div className="room">
            <nav aria-label="Fil d’Ariane" className="breadcrumb">
                {/*l'univers est un lien : on revient au catalogue filtré sur cet univers*/}
                <Link to={CLIENT_PATHS.home}>Accueil</Link> / <Link
                to={`${CLIENT_PATHS.catalogue}?universe=${room.universe}`}>{UNIVERSE_LABELS[room.universe]}</Link> / {room.name}
            </nav>
            <p className="eyebrow">{UNIVERSE_LABELS[room.universe]}</p>
            <title>{`${room.name} · Pure Zen`}</title>
            <h1>{room.name}</h1>

            {room.products.length === 0 ? (
                //état vide : la pièce existe mais n'a pas encore de meuble
                <div className="empty">
                    <h2>Cette pièce arrive bientôt.</h2>
                    <p>Nous choisissons encore ses meubles. Découvrez le catalogue en attendant.</p>
                    <Link to={CLIENT_PATHS.catalogue} className="button">Voir le catalogue</Link>
                </div>
            ) : (
                <div className="grid">
                    {room.products.map((p) => <ProductCard key={p.product_id} product={p}/>)}
                </div>
            )}
        </div>
    );
};

export default Room;
