/*
 * L’en-tête, comme le composant « 6. En-tête » de mon Figma : le logo et le menu à gauche, « PURE ZEN » au centre, la recherche, le compte et le panier à droite.
 * Sur téléphone : un bouton menu, le nom, le compte et le panier. Le sous-menu « Pièces à vivre » est rempli par l’API.
 * Chaque icône a un nom pour les lecteurs d’écran (aria-label).
 *
 * In English: Site header from the Figma component: menu, brand, search, account and cart.
 */
//en-tête : logo, menu, sous-menu « Pièces à vivre » rempli par l'API, recherche, compte, panier
import {useEffect, useState, useSyncExternalStore} from "react";
import {Link, NavLink, useNavigate} from "react-router-dom";
import api from "../axios/axiosConfig";
import {useAuth} from "../context/AuthContext";
import {useCart} from "../context/CartContext";
import {CLIENT_PATHS, roomPath} from "../routes/path";
import {UNIVERSE_LABELS} from "../utils/format";

//largeur où l'en-tête passe en mode compact (même valeur que dans index.css)
const COMPACT = "(min-width: 1024px) and (max-width: 1279px)";
// Prévient React quand la largeur de l'écran passe au-dessus ou en dessous du seuil « compact »
// (utilisé avec useSyncExternalStore, la façon recommandée de lire une valeur du navigateur).
const subscribeCompact = (callback) => {
    const media = window.matchMedia(COMPACT);
    media.addEventListener("change", callback);
    return () => media.removeEventListener("change", callback);
};
// Vrai si l'écran est entre 1024 et 1279 px : on raccourcit alors le texte de la recherche.
const isCompact = () => window.matchMedia(COMPACT).matches;

// L'en-tête : menu (avec « Pièces à vivre »), nom du site, recherche, « Bonjour, Léa » ou « Administration »,
// bouton de déconnexion et panier. Sur téléphone, le menu s'ouvre avec le bouton ☰ et la page derrière est bloquée.
const Header = () => {
    const {user, isAuthenticated, isAdmin, logout} = useAuth();
    const {count} = useCart();
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [roomsOpen, setRoomsOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [search, setSearch] = useState("");
    //en-tête compact (1024 à 1279 px) : le champ est étroit, on raccourcit le texte d'aide
    const compact = useSyncExternalStore(subscribeCompact, isCompact);

    useEffect(() => {
        api.get("/categories")
            .then((response) => setCategories(response.data))
            .catch(() => setCategories([])); //le menu reste utilisable sans le sous-menu
    }, []);

    //les pièces rangées par univers : {INDOOR: [...], KIDS: [...]}
    const byUniverse = categories.reduce((groups, c) => {
        (groups[c.universe] ||= []).push(c);
        return groups;
    }, {});

    //menu mobile ouvert : la page derrière ne défile plus, seul le menu défile
    useEffect(() => {
        document.body.style.overflow = menuOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [menuOpen]);

    const closeMenus = () => {
        setRoomsOpen(false);
        setMenuOpen(false);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        const text = search.trim();
        navigate(text ? `${CLIENT_PATHS.catalogue}?search=${encodeURIComponent(text)}` : CLIENT_PATHS.catalogue);
        closeMenus();
    };

    const handleLogout = async () => {
        await logout();
        closeMenus();
        navigate(CLIENT_PATHS.home);
    };

    return (
        <header className="header">
            <div className="header__bar">
                {/*à gauche : menu (bouton sur mobile), logo rond, liens*/}
                <div className="header__left">
                    <button className="header__burger" type="button" aria-expanded={menuOpen}
                            aria-controls="menu-principal" onClick={() => setMenuOpen(!menuOpen)}>
                        <span className="sr-only">Menu</span>
                        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="1.5"/></svg>
                    </button>
                    {/*le logo est décoratif : le lien vers l’accueil est le nom « PURE ZEN » au centre (WAVE : pas deux liens côte à côte vers la même page)*/}
                    <span className="header__logo"><img src="/images/logo/pure-zen-rond.png" alt="" width="44" height="44"/></span>
                    <nav id="menu-principal" className={`nav ${menuOpen ? "nav--open" : ""}`} aria-label="Menu principal">
                        <NavLink to={CLIENT_PATHS.home} end onClick={closeMenus}>Accueil</NavLink>
                        <NavLink to={CLIENT_PATHS.catalogue} onClick={closeMenus}>Catalogue</NavLink>
                        <div className="nav__rooms">
                            <button type="button" aria-expanded={roomsOpen} aria-controls="sous-menu-pieces"
                                    onClick={() => setRoomsOpen(!roomsOpen)}>
                                Pièces à vivre <span aria-hidden="true">▾</span>
                            </button>
                            {roomsOpen && (
                                <div id="sous-menu-pieces" className="submenu">
                                    {Object.keys(UNIVERSE_LABELS).filter((u) => byUniverse[u]).map((universe) => (
                                        <div key={universe} className="submenu__col">
                                            <p className="submenu__title">{UNIVERSE_LABELS[universe]}</p>
                                            <ul>
                                                {byUniverse[universe].map((room) => (
                                                    <li key={room.category_id}>
                                                        {/*pièce sans meuble : cliquable comme dans le prototype Figma, en gris avec « bientôt » ;
                                                          elle ouvre la page « pièce vide », qui propose une pièce déjà meublée*/}
                                                        <Link to={roomPath(room.category_id)} onClick={closeMenus}
                                                              className={room.product_count === 0 ? "submenu__soon" : undefined}>
                                                            {room.name}{room.product_count === 0 && <span className="soon"> bientôt</span>}
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        {/*sur téléphone, la déconnexion est dans le menu (pas assez de place en haut)*/}
                        {isAuthenticated && <button type="button" className="nav__logout" onClick={handleLogout}>Déconnexion</button>}
                    </nav>
                </div>

                {/*au centre : le nom du site, comme dans le Figma*/}
                <Link to={CLIENT_PATHS.home} className="header__brand" onClick={closeMenus} aria-label="Pure Zen, retour à l’accueil">
                    <span className="header__name">Pure Zen</span>
                    <span className="header__tagline">A Japandi lifestyle</span>
                </Link>

                {/*à droite : recherche, compte, panier*/}
                <div className="header__right">
                    <form className="header__search" role="search" onSubmit={handleSearch}>
                        <label htmlFor="recherche" className="sr-only">Rechercher un meuble</label>
                        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M15.5 15.5 21 21" stroke="currentColor" strokeWidth="1.6"/></svg>
                        <input id="recherche" type="search" placeholder={compact ? "Rechercher…" : "Rechercher un meuble, une pièce…"} value={search}
                               onChange={(e) => setSearch(e.target.value)} maxLength={120}/>
                    </form>
                    {isAuthenticated ? (
                        <>
                            {/*message de bienvenue : le prénom du client, ou l'accès direct à l'administration pour l'admin*/}
                            <Link to={isAdmin ? CLIENT_PATHS.admin : CLIENT_PATHS.myOrders} className="header__account" onClick={closeMenus}
                                  aria-label={isAdmin ? "Espace administrateur" : `Mon compte, connecté en tant que ${user.first_name}`}>
                                <UserIcon/><span>{isAdmin ? "Administration" : `Bonjour, ${user.first_name}`}</span>
                            </Link>
                            <button type="button" className="header__logout" onClick={handleLogout} title="Déconnexion">
                                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg>
                                <span className="sr-only">Déconnexion</span>
                            </button>
                        </>
                    ) : (
                        <Link to={CLIENT_PATHS.login} className="header__account" onClick={closeMenus} aria-label="Mon compte">
                            <UserIcon/><span>Mon compte</span>
                        </Link>
                    )}
                    <Link to={CLIENT_PATHS.cart} className="header__cart" onClick={closeMenus}
                          aria-label={`Panier, ${count} article${count > 1 ? "s" : ""}`}>
                        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="9" width="16" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="M8.5 9V7a3.5 3.5 0 0 1 7 0v2" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg>
                        <span className="badge-count">{count}</span>
                    </Link>
                </div>
            </div>
        </header>
    );
};

//icône « compte » du Figma (silhouette)
const UserIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg>
);

export default Header;

/* En résumé : un seul en-tête qui s’adapte au téléphone, à la tablette et à l’ordinateur. */
