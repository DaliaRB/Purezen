/*
 * La page d’une pièce, fidèle à ma maquette Figma « Page pièce (modèle : Salon) », en trois parties :
 *   1. l’ouverture : fil d’Ariane, univers, nom de la pièce, texte d’intro, lien « N pièces à découvrir ↓ »,
 *      « Voir aussi » (les autres pièces du même univers) et la grande photo en arche ;
 *   2. « Nos pièces pour cet espace » : la grille des meubles de la pièce ;
 *   3. « Idées d’ambiance » : un texte, un bouton vers le catalogue et deux photos en arche.
 * Une pièce sans meuble garde la même page, avec « Cette pièce arrive bientôt » à la place de la grille (planche
 * « Page pièce vide » du Figma), et un lien vers une autre pièce du même univers qui a déjà des meubles.
 * Les meubles et les autres pièces viennent de l’API ; le texte d’intro et les photos d’ambiance viennent de utils/rooms.js.
 *
 * In English: Room page built from the Figma mock-up (opening, furniture grid, mood ideas), with an empty state.
 */
//page pièce : UNE seule page pour les 15 pièces, remplie par l'API (GET /categories/:id et GET /categories)
import {useEffect, useState} from "react";
import {Link, useParams} from "react-router-dom";
import api, {errorMessage} from "../axios/axiosConfig";
import ProductCard from "../components/ProductCard";
import {UNIVERSE_LABELS} from "../utils/format";
import {roomContent} from "../utils/rooms";
import {CLIENT_PATHS, roomPath} from "../routes/path";

// La page d'une pièce (/pieces/:id). Deux appels à l'API, lancés ensemble :
// /categories/:id donne la pièce et ses meubles ; /categories donne toutes les pièces, pour « Voir aussi ».
const Room = () => {
    const {id} = useParams();
    //la réponse est rangée avec l'id de la pièce qu'elle concerne (voir Product.jsx)
    const [result, setResult] = useState({id: null, room: null, rooms: [], error: ""});

    useEffect(() => {
        let active = true;
        Promise.all([api.get(`/categories/${id}`), api.get("/categories").catch(() => ({data: []}))])
            .then(([room, all]) => active && setResult({id, room: room.data, rooms: all.data, error: ""}))
            .catch((err) => active && setResult({id, room: null, rooms: [], error: errorMessage(err, "Cette pièce est indisponible.")}));
        return () => {
            active = false;
        };
    }, [id]);

    if (result.id !== id) return <p className="state">Chargement…</p>;
    if (result.error) return <p className="message message--error" role="alert">{result.error}</p>;
    const {room, rooms} = result;
    const content = roomContent(room.name);
    const count = room.products.length;
    //« Voir aussi » : les autres pièces du même univers (celles sans meuble sont marquées « bientôt »)
    const siblings = rooms.filter((r) => r.universe === room.universe && r.category_id !== room.category_id);
    //pièce vide : on propose une pièce du même univers qui a déjà des meubles (sinon le catalogue)
    const suggestion = siblings.find((r) => r.product_count > 0);
    const lowerName = room.name.toLowerCase();

    return (
        <div className="room">
            <title>{`${room.name} · Pure Zen`}</title>

            {/* 1. Ouverture : texte à gauche, grande photo en arche à droite (au-dessus sur téléphone) */}
            <section className="room__opening">
                <div className="room__text">
                    <nav aria-label="Fil d’Ariane" className="breadcrumb">
                        <Link to={CLIENT_PATHS.home}>Accueil</Link> / <Link to={`${CLIENT_PATHS.home}#pieces`}>Pièces à vivre</Link> / <span aria-current="page">{room.name}</span>
                    </nav>
                    <p className="eyebrow">{UNIVERSE_LABELS[room.universe]}</p>
                    <h1 className="room__title">{room.name}</h1>
                    <p className="lead">{content.intro}</p>
                    {count > 0 && (
                        <a href="#meubles" className="link-more">
                            {count} {count > 1 ? "pièces" : "pièce"} à découvrir <span aria-hidden="true">↓</span>
                        </a>
                    )}
                    {siblings.length > 0 && (
                        <div className="room__siblings">
                            <span className="room__see">Voir aussi :</span>
                            <ul>
                                {siblings.map((r) => (
                                    <li key={r.category_id}>
                                        <Link className="chip" to={roomPath(r.category_id)}>
                                            {r.name}{r.product_count === 0 && <span className="chip__soon">bientôt</span>}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
                {/*photo décorative : le nom de la pièce est déjà dans le titre, alt vide*/}
                <img className="arch room__photo" src={content.hero} alt="" width="520" height="640" fetchPriority="high"/>
            </section>

            {/* 2. Les meubles de la pièce */}
            <section className="room__products" id="meubles" aria-labelledby="meubles-titre" tabIndex={-1}>
                <p className="eyebrow">La sélection {lowerName}</p>
                <h2 id="meubles-titre">Nos pièces pour cet espace</h2>
                {room.universe === "PLANTS" &&
                    <p className="note">Chaque plante indique si elle est sans danger pour les chats et les chiens (liste de l’ASPCA).</p>}
                {count === 0 ? (
                    //état vide : la pièce existe mais n'a pas encore de meuble
                    <div className="empty">
                        <h3>Cette pièce arrive bientôt</h3>
                        <p>Nous sélectionnons encore les meubles de la pièce « {room.name} ».
                            {suggestion ? ` Découvrez la pièce « ${suggestion.name} » en attendant.` : " Découvrez le catalogue en attendant."}</p>
                        {suggestion
                            ? <Link to={roomPath(suggestion.category_id)} className="button">Découvrir : {suggestion.name}</Link>
                            : <Link to={CLIENT_PATHS.catalogue} className="button">Voir le catalogue</Link>}
                    </div>
                ) : (
                    <div className="grid grid--4">
                        {room.products.map((p) => <ProductCard key={p.product_id} product={p} headingLevel={3}/>)}
                    </div>
                )}
            </section>

            {/* 3. Idées d'ambiance : fond « papier de riz » sur toute la largeur */}
            <section className="room__mood bleed">
                <div className="container room__mood-inner">
                    <div>
                        <p className="eyebrow">Idées d’ambiance</p>
                        <h2>Composer votre {lowerName}</h2>
                        <p className="lead">Peu de meubles, bien placés, et de la place autour. Laissez la lumière faire le reste.</p>
                        <Link to={CLIENT_PATHS.catalogue} className="button button--secondary">Voir tout le catalogue</Link>
                    </div>
                    <div className="room__mood-photos">
                        {content.ambiance.map((src) => (
                            <img key={src} className="arch" src={src} alt="" width="260" height="351" loading="lazy"/>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Room;

/* En résumé : une seule page pour toutes les pièces, avec la même mise en page que la maquette Figma. */
