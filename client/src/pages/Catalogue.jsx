/*
 * Le catalogue : les filtres sont rangés dans l’URL, donc une recherche peut se partager.
 * À chaque changement de l’URL, je redemande les meubles à l’API. La réponse est rangée avec les filtres qu’elle concerne : je sais ainsi quand j’attends encore.
 * Les filtres sont des pastilles, comme le composant « Filtre » de ma maquette Figma (un choix par groupe).
 * Sur téléphone, les filtres s’ouvrent avec le bouton « Filtrer ».
 *
 * In English: Catalogue page with filters, search and sort kept in the URL.
 */
//catalogue : les filtres sont dans l'URL (?universe=KIDS&sort=price_asc…), on peut donc partager une recherche
import {useEffect, useState} from "react";
import {Link, useSearchParams} from "react-router-dom";
import api, {errorMessage} from "../axios/axiosConfig";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";
import {UNIVERSE_LABELS} from "../utils/format";
import {CLIENT_PATHS} from "../routes/path";

//« chene » dans l'URL doit sélectionner « Chêne » dans la liste (comparaison sans accents ni majuscules)
const pick = (list, value) =>
    list.find((item) => item.localeCompare(value || "", "fr", {sensitivity: "base"}) === 0) || "";

// Le catalogue : les filtres et la page sont dans l'URL (useSearchParams), donc une recherche se partage.
// À chaque changement de l'URL, useEffect redemande les meubles à l'API ; « key » permet de savoir
// si la réponse affichée correspond encore aux filtres (sinon on affiche « Chargement… »).
const Catalogue = () => {
    const [params, setParams] = useSearchParams();
    //la réponse est rangée avec les filtres qu'elle concerne (key) : si l'URL change, on sait qu'on charge
    const [result, setResult] = useState({key: null, products: [], total: 0, error: ""});
    const [showFilters, setShowFilters] = useState(false); //sur mobile, les filtres s'ouvrent avec le bouton « Filtrer »

    //à chaque changement de l'URL, on redemande les meubles à l'API avec les mêmes filtres
    const key = params.toString();
    useEffect(() => {
        let active = true;
        //12 meubles par page : l'API renvoie la page demandée et le total dans l'en-tête X-Total-Count
        const query = Object.fromEntries(new URLSearchParams(key));
        api.get("/products", {params: {...query, page: query.page || "1"}})
            .then((response) => active && setResult({key, products: response.data, total: Number(response.headers["x-total-count"]) || response.data.length, error: ""}))
            .catch((err) => active && setResult({key, products: [], total: 0, error: errorMessage(err, "Le catalogue est indisponible pour le moment.")}));
        return () => {
            active = false;
        };
    }, [key]);
    const loading = result.key !== key;

    //matériaux et pays des filtres : ceux des meubles en base (un nouveau matériau ajouté par l'admin apparaît tout seul)
    const [options, setOptions] = useState({materials: [], countries: []});
    useEffect(() => {
        api.get("/products/options").then((response) => setOptions(response.data)).catch(() => {});
    }, []);

    //le filtre « sans danger pour les animaux » n'apparaît que s'il existe au moins un meuble concerné
    const [hasPetSafe, setHasPetSafe] = useState(false);
    useEffect(() => {
        api.get("/products", {params: {pet_safe: "true"}})
            .then((response) => setHasPetSafe(response.data.length > 0))
            .catch(() => setHasPetSafe(false));
    }, []);
    const {products, total, error} = result;
    const PAGE_SIZE = 12; //même valeur que l'API (productService)
    const page = Math.max(1, Number(params.get("page")) || 1);
    const pages = Math.ceil(total / PAGE_SIZE);

    //change un filtre dans l'URL (valeur vide → on l'enlève)
    const setFilter = (key, value) => {
        const next = new URLSearchParams(params);
        if (value) next.set(key, value); else next.delete(key);
        next.delete("page"); //un nouveau filtre repart de la page 1
        setParams(next);
    };

    //changer de page : la page est aussi dans l'URL (partageable), puis on remonte en haut de la liste
    const goToPage = (n) => {
        const next = new URLSearchParams(params);
        if (n > 1) next.set("page", String(n)); else next.delete("page");
        setParams(next);
        window.scrollTo(0, 0);
    };

    //un groupe de filtres en boutons « pastilles » (composant « Filtre » du Figma) : un seul choix actif par groupe.
    //aria-pressed dit au lecteur d'écran quelle pastille est choisie ; « Tout » / « Tous » enlève le filtre de l'URL.
    const chips = (name, title, allLabel, items, current) => (
        <div className="filters__group" role="group" aria-labelledby={`filtre-${name}`}>
            <p className="filters__title" id={`filtre-${name}`}>{title}</p>
            <div className="filters__chips">
                <button type="button" className="chip" aria-pressed={!current} onClick={() => setFilter(name, "")}>{allLabel}</button>
                {items.map(([value, label]) => (
                    <button key={value} type="button" className="chip" aria-pressed={current === value}
                            onClick={() => setFilter(name, current === value ? "" : value)}>{label}</button>
                ))}
            </div>
        </div>
    );

    return (
        <div className="catalogue">
            <title>Catalogue · Pure Zen</title>
            <nav aria-label="Fil d’Ariane" className="breadcrumb">
                <Link to={CLIENT_PATHS.home}>Accueil</Link> / <span aria-current="page">Catalogue</span>
            </nav>
            <h1 className="page-title">Catalogue</h1>
            <p className="lead">Tout le mobilier Pure Zen, rangé par univers. Filtrez par matériau, pays de fabrication ou sécurité pour les animaux.</p>
            {params.get("search") && <p>Résultats pour « {params.get("search")} »</p>}

            <button type="button" className="button filters-toggle" aria-expanded={showFilters}
                    aria-controls="filtres" onClick={() => setShowFilters(!showFilters)}>Filtrer</button>
            <div className="catalogue__layout">
                <aside id="filtres" className={`filters ${showFilters ? "filters--open" : ""}`} aria-label="Filtres">
                    {chips("universe", "Univers", "Tout", Object.entries(UNIVERSE_LABELS), params.get("universe") || "")}
                    {chips("material", "Matériau", "Tous", options.materials.map((m) => [m, m]), pick(options.materials, params.get("material")))}
                    {chips("country", "Pays de fabrication", "Tous", options.countries.map((c) => [c, c]), pick(options.countries, params.get("country")))}
                    {/*caché tant qu'aucun meuble n'est « sans danger pour les animaux » (gardé si l'URL le demande, pour pouvoir l'enlever)*/}
                    {(hasPetSafe || params.get("pet_safe") === "true") && (
                        <div className="filters__group" role="group" aria-labelledby="filtre-animaux">
                            <p className="filters__title" id="filtre-animaux">Animaux</p>
                            <div className="filters__chips">
                                <button type="button" className="chip" aria-pressed={params.get("pet_safe") === "true"}
                                        onClick={() => setFilter("pet_safe", params.get("pet_safe") === "true" ? "" : "true")}>Sans danger pour les animaux</button>
                            </div>
                        </div>
                    )}
                    <button type="button" className="button button--secondary" onClick={() => setParams({})}>Réinitialiser</button>
                </aside>

                <section>
                    <div className="catalogue__top">
                        <p aria-live="polite">{loading ? "Chargement…" : `${total} résultat${total > 1 ? "s" : ""}${pages > 1 ? ` · page ${page} sur ${pages}` : ""}`}</p>
                        <label>Trier par
                            <select value={params.get("sort") || "name"} onChange={(e) => setFilter("sort", e.target.value === "name" ? "" : e.target.value)}>
                                <option value="name">Nom</option>
                                <option value="price_asc">Prix croissant</option>
                                <option value="price_desc">Prix décroissant</option>
                            </select>
                        </label>
                    </div>

                    {error && <p className="message message--error" role="alert">{error}</p>}
                    {/*univers ou « sans danger pour les animaux » encore vides : la sélection arrive bientôt (ce n'est pas une erreur de filtre)*/}
                    {!loading && !error && products.length === 0 && (
                        (params.get("universe") || params.get("pet_safe") === "true")
                        && [...params.keys()].every((k) => ["universe", "pet_safe", "sort"].includes(k))
                            ? <p className="state">Cette sélection arrive bientôt : nous choisissons encore des meubles dont nous connaissons l’origine.</p>
                            : <p className="state">Aucun meuble ne correspond à ces filtres.</p>
                    )}

                    <div className="grid grid--3">
                        {products.map((p) => <ProductCard key={p.product_id} product={p}/>)}
                    </div>
                    {!loading && <Pagination page={page} pages={pages} onChange={goToPage}/>}
                </section>
            </div>
        </div>
    );
};

export default Catalogue;

/* En résumé : c’est l’API qui filtre, le front n’affiche que ce qu’elle renvoie. */
