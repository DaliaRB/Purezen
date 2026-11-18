/*
 * L’accueil, fidèle à ma maquette Figma : l’accroche, la photo en arche avec l’ensō derrière, la réassurance, le manifeste, mes trois promesses, « Nos meilleures ventes », les cinq univers et « Le rituel du soir ».
 * Un seul h1 sur la page, et chaque photo a son texte alternatif.
 * Les univers mènent au catalogue déjà filtré (?universe=KIDS…).
 *
 * In English: Home page built from the Figma mock-up.
 */
//accueil (maquette « Desktop · Accueil » du Figma, version 3)
import {useEffect, useState} from "react";
import {Link, useLocation} from "react-router-dom";
import api from "../axios/axiosConfig";
import {CLIENT_PATHS} from "../routes/path";
import Enso from "../components/Enso";
import ProductCard from "../components/ProductCard";

const PROMISES = [
    {num: "01", title: "Peu de meubles, bien choisis", image: "promesse-couloir.jpg",
        alt: "Couloir japonais en bois, baigné de lumière",
        text: "Pas un catalogue de trois mille références. Une sélection courte, rangée pièce par pièce, où chaque meuble va avec les autres."},
    {num: "02", title: "Tout est écrit sur la fiche", image: "promesse-poterie.jpg",
        alt: "Mains qui façonnent un pot en terre sur un tour",
        text: "Matériau, dimensions, pays de fabrication et stock : vous savez d’où vient le meuble avant de l’acheter."},
    {num: "03", title: "Des matières qui vieillissent bien", image: "promesse-bois.jpg",
        alt: "Veines d’un bois massif vues de près",
        text: "Chêne, frêne, noyer, papier washi, lin. Avec le temps, ils prennent une patine au lieu de s’abîmer."},
];

const UNIVERSES = [
    {code: "INDOOR", title: "À l’intérieur", text: "Entrée, salon, salle à manger, chambre, salle de bain",
        image: "univers-interieur.jpg", alt: "Salon clair avec une étagère en bois"},
    {code: "KIDS", title: "Enfants", text: "Chambres bébé, enfant et ado",
        image: "univers-enfants.jpg", alt: "Chambre d’enfant douce avec un lit en bois"},
    {code: "OUTDOOR", title: "À l’extérieur", text: "Balcon, terrasse et jardin",
        image: "univers-exterieur.jpg", alt: "Jardin zen de pierres et de gravier ratissé"},
    {code: "PLANTS", title: "Plantes", text: "D’intérieur et d’extérieur",
        image: "univers-plantes.jpg", alt: "Bonsaï posé devant un rouleau peint"},
    {code: "PETS", title: "Animaux", text: "Mobilier, jouets, plantes sans danger",
        image: "univers-animaux.jpg", alt: "Chat installé dans une étagère en bois"},
];

const IMG = "/images/home/";

// L'accueil, fidèle à la maquette Figma : l'accroche, la photo en arche et l'ensō, la réassurance, le manifeste,
// les meilleures ventes (/products/best-sellers), les 5 univers (grisés « bientôt » s'ils sont vides, grâce à /categories)
// et « Le rituel du soir ».
// Le lien « Pièces à vivre » du pied de page descend jusqu'à la section #pieces.
const Home = () => {
    const {hash} = useLocation();
    //lien « Pièces à vivre » du pied de page (/#pieces) : on descend jusqu’à la section
    useEffect(() => {
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    }, [hash]);

    //univers qui ont au moins un meuble (l'API donne le nombre de meubles de chaque pièce)
    //tant que la réponse n'est pas là (null), on n'affiche aucun badge « Bientôt »
    const [filled, setFilled] = useState(null);
    useEffect(() => {
        api.get("/categories")
            .then((response) => setFilled(new Set(response.data.filter((c) => c.product_count > 0).map((c) => c.universe))))
            .catch(() => setFilled(null));
    }, []);

    //« Nos meilleures ventes » : les 4 meubles les plus vendus, calculés par l'API à partir des commandes payées.
    //Si l'API ne répond pas, la section ne s'affiche pas (l'accueil reste utilisable).
    const [bestSellers, setBestSellers] = useState([]);
    useEffect(() => {
        api.get("/products/best-sellers")
            .then((response) => setBestSellers(response.data))
            .catch(() => setBestSellers([]));
    }, []);

    return (
    <div className="home">
        <section className="hero">
            <div className="hero__text">
                <p className="eyebrow">Mobilier Japandi pour toute la famille</p>
                <title>Pure Zen · Mobilier Japandi</title>
                <h1 className="hero__title">Une maison qui respire</h1>
                <p className="lead">Quand le Japon et la Scandinavie se rencontrent chez vous, ils font de la place
                    pour ce qui compte vraiment. Ici, chaque meuble a sa place. Et toute la famille aussi : des
                    tout-petits aux ados, sans oublier les plantes et les animaux.</p>
                <Link to={CLIENT_PATHS.catalogue} className="button">Voir le catalogue</Link>
            </div>
            {/*composition du Figma : l'ensō (cercle ouvert) derrière la photo en arche*/}
            <div className="hero__art">
                <Enso className="hero__enso" size={520}/>
                <img className="arch hero__photo" src={`${IMG}hero-salon-the.jpg`}
                     srcSet={`${IMG}hero-salon-the-700.jpg 700w, ${IMG}hero-salon-the.jpg 1200w`}
                     sizes="(min-width: 1024px) 420px, 75vw" fetchPriority="high"
                     alt="Salle à manger japonaise en bois sombre, éclairée par des lanternes" width="420" height="600"/>
            </div>
        </section>

        <ul className="reassurance bleed">
            <li>Origine indiquée sur chaque meuble</li>
            <li>Bois massif et matières naturelles</li>
            <li>Vos données protégées</li>
        </ul>

        <section className="manifesto">
            <Enso size={72}/>
            <p className="eyebrow">Japandi, nom masculin</p>
            <p className="manifesto__text">Le calme du Japon, la chaleur du Nord. Deux façons d’habiter qui disent la
                même chose : garder l’essentiel, et en prendre soin.</p>
        </section>

        <section className="why bleed">
            <div className="container">
                <div className="why__head">
                    <Enso size={64}/>
                    <p className="eyebrow">Pourquoi Pure Zen</p>
                    <h2 className="why__title">Le Japandi, c’est l’essentiel et rien de superflu. Nous avons appliqué
                        la même règle à la boutique.</h2>
                </div>
                <div className="promises">
                    {PROMISES.map((p) => (
                        <article key={p.num}>
                            <img className="arch" src={IMG + p.image} alt={p.alt} width="368" height="400" loading="lazy"/>
                            {/*le numéro fait partie du titre : WAVE ne le prend plus pour un titre isolé*/}
                            <h3><span className="num">{p.num}</span> {p.title}</h3>
                            <p className="muted">{p.text}</p>
                        </article>
                    ))}
                </div>
            </div>
        </section>

        {bestSellers.length > 0 && (
            <section className="best" aria-labelledby="meilleures-ventes">
                <div className="best__head">
                    <div>
                        <p className="eyebrow">Les plus aimés</p>
                        <h2 id="meilleures-ventes">Nos meilleures ventes</h2>
                    </div>
                    <Link to={CLIENT_PATHS.catalogue} className="link-more">Tout voir<span className="sr-only"> le catalogue</span></Link>
                </div>
                <div className="grid grid--4">
                    {bestSellers.map((p) => <ProductCard key={p.product_id} product={p} headingLevel={3}/>)}
                </div>
            </section>
        )}

        <section className="rooms" id="pieces">
            <p className="eyebrow">Pièce par pièce</p>
            <h2>Pièces à vivre</h2>
            <ul className="universes">
                {UNIVERSES.map((u) => {
                    const content = (
                        <>
                            <img className="arch" src={IMG + u.image} alt={u.alt} width="220" height="297" loading="lazy"/>
                            <h3 className="universes__title">{u.title}</h3>
                            <span className="universes__text">{u.text}</span>
                        </>
                    );
                    //univers sans meuble : carte grisée, pas de lien (on ne mène pas vers une page vide)
                    const soon = filled && !filled.has(u.code);
                    return (
                        <li key={u.code}>
                            {soon ? (
                                <div className="universes__card universes__card--soon">
                                    <span className="badge-soon">Bientôt</span>
                                    {content}
                                </div>
                            ) : (
                                <Link className="universes__card" to={`${CLIENT_PATHS.catalogue}?universe=${u.code}`}>{content}</Link>
                            )}
                        </li>
                    );
                })}
            </ul>
        </section>

        <section className="ritual bleed">
            <div className="container ritual__inner">
                <div>
                    <p className="eyebrow eyebrow--light">Le rituel du soir</p>
                    <h2>Éteindre le plafonnier. Allumer la lampe en papier.</h2>
                    <p className="ritual__text">C’est souvent là que tout commence : une lumière douce, un bois qu’on a
                        envie de toucher, et rien qui traîne.</p>
                    <Link to={`${CLIENT_PATHS.catalogue}?search=lampe`} className="button button--outline">Voir les
                        luminaires</Link>
                </div>
                <img className="arch ritual__photo" src={`${IMG}rituel-lampe.jpg`}
                     alt="Lampe en papier plissé, allumée dans la pénombre" width="420" height="257" loading="lazy"/>
            </div>
        </section>
    </div>
    );
};

export default Home;

/* En résumé : une page d’accueil qui donne envie, et qui reste lisible au clavier et au lecteur d’écran. */
