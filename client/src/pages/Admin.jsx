/*
 * L’administration en six onglets : la vue d’ensemble, les meubles, les commandes, les comptes, la newsletter et le journal.
 * Vue d’ensemble : les chiffres viennent de GET /admin/stats (calculés en SQL), avec les meubles à réapprovisionner.
 * Meubles : matériau et pays avec des suggestions (une valeur nouvelle demande une confirmation, l’API la met en forme),
 * l’image se choisit dans une liste déroulante (moins d’erreurs de saisie),
 * avec un aperçu de l’image ; l’admin peut aussi envoyer une nouvelle photo (POST /admin/images), sans développeur.
 * La case « sans danger pour les animaux » n’apparaît que pour les plantes.
 * Commandes : filtre par statut, recherche par numéro, et détail (client, adresse, lignes).
 * Supprimer un meuble déjà commandé est refusé par l’API (409) : je garde l’historique des commandes.
 * Un admin ne voit pas de bouton pour se désactiver lui-même, et l’API le refuse de toute façon.
 *
 * In English: Admin page: dashboard, furniture, orders, accounts and audit journal.
 */
//espace administrateur : vue d'ensemble, meubles, commandes, comptes, journal d'audit
// chaque appel passe par les routes /admin de l'API, protégées par authenticate + authorizeRoles("ADMIN")
import {useEffect, useState} from "react";
import api, {errorMessage} from "../axios/axiosConfig";
import {formatPrice, PET_SAFE_MATERIAL, STATUS_LABELS} from "../utils/format";
//la liste des photos présentes dans public/images/products (fabriquée par vite.config.js)
import productImages from "virtual:product-images";
import {useAuth} from "../context/AuthContext";

//même seuil que l'API (statsService) : 3 exemplaires ou moins = stock faible, 0 = rupture
const LOW_STOCK = 3;

//photos du site (livrées avec le code) : leur adresse commence par ce dossier
const IMAGE_FOLDER = "/images/products/";
const SITE_IMAGES = productImages.map((file) => ({file, image_url: IMAGE_FOLDER + file}));

//envoi d'une photo : mêmes limites que l'API (confort : l'API revérifie le contenu du fichier)
const UPLOAD_TYPES = ["image/jpeg", "image/png", "image/webp"];
const UPLOAD_MAX = 2 * 1024 * 1024;

const EMPTY_PRODUCT = {
    name: "", description: "", price: "", stock: 0, dimensions: "", material: "", country_of_origin: "",
    image_url: "", image_alt: "", pet_safe: false, category_id: "",
};

// Date courte à la française (« 17 nov. 2026 ») pour les tableaux de l'admin.
const formatDate = (value) => new Date(value).toLocaleDateString("fr-FR", {day: "numeric", month: "short", year: "numeric"});

//petite étiquette de stock : rupture (0), stock faible (1 à 3), sinon le nombre seul
const StockBadge = ({stock}) => {
    if (stock === 0) return <span className="badge badge--out">Rupture</span>;
    if (stock <= LOW_STOCK) return <span className="badge badge--low">Stock faible : {stock}</span>;
    return <>{stock}</>;
};

// ===========VUE D'ENSEMBLE=============
const DashboardTab = ({openTab}) => {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        api.get("/admin/stats").then((r) => setStats(r.data)).catch((err) => setError(errorMessage(err)));
    }, []);

    if (error) return <p className="message message--error" role="alert">{error}</p>;
    if (!stats) return <p className="state">Chargement…</p>;

    const byStatus = stats.orders_by_status;
    return (
        <>
            <div className="kpis">
                <div className="kpi"><p className="kpi__label">Chiffre d’affaires encaissé</p><p className="kpi__value">{formatPrice(stats.revenue)}</p>
                    <p className="kpi__note">{stats.paid_orders} commande{stats.paid_orders > 1 ? "s" : ""} payée{stats.paid_orders > 1 ? "s" : ""}</p></div>
                <div className="kpi"><p className="kpi__label">À expédier</p><p className="kpi__value">{stats.to_ship}</p>
                    {stats.to_ship > 0 && <button type="button" className="link-button" onClick={() => openTab("orders", {status: "PAID"})}>Voir les commandes à expédier</button>}</div>
                <div className="kpi"><p className="kpi__label">En attente de paiement</p><p className="kpi__value">{byStatus.PENDING_PAYMENT}</p></div>
                <div className="kpi"><p className="kpi__label">Clients</p><p className="kpi__value">{stats.customers}</p></div>
            </div>

            <div className="dashboard">
                <section>
                    <h2>Commandes par statut</h2>
                    <table className="table">
                        <caption className="sr-only">Nombre de commandes par statut</caption>
                        <thead><tr><th scope="col">Statut</th><th scope="col">Commandes</th></tr></thead>
                        <tbody>
                        {Object.entries(byStatus).map(([status, count]) => (
                            <tr key={status}><td>{STATUS_LABELS[status]}</td><td>{count}</td></tr>
                        ))}
                        </tbody>
                    </table>
                </section>

                <section>
                    <h2>Stock à surveiller</h2>
                    {stats.low_stock.length === 0 ? (
                        <p className="state">Aucun meuble sous {stats.low_stock_threshold + 1} exemplaires.</p>
                    ) : (
                        <table className="table">
                            <caption className="sr-only">Meubles en rupture ou en stock faible</caption>
                            <thead><tr><th scope="col">Meuble</th><th scope="col">Stock</th></tr></thead>
                            <tbody>
                            {stats.low_stock.map((p) => (
                                <tr key={p.product_id}><td>{p.name}</td><td><StockBadge stock={p.stock}/></td></tr>
                            ))}
                            </tbody>
                        </table>
                    )}
                    <button type="button" className="link-button" onClick={() => openTab("products", {lowStock: true})}>Gérer le stock</button>
                </section>
            </div>
        </>
    );
};

// ===========MEUBLES=============
const ProductsTab = ({initialLowStock = false}) => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(EMPTY_PRODUCT);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState({text: "", ok: true});
    const [lowStockOnly, setLowStockOnly] = useState(initialLowStock);
    //aperçu de l'image : null = pas encore chargée, true = trouvée, false = introuvable
    const [imageFound, setImageFound] = useState(null);
    const [uploaded, setUploaded] = useState([]); //photos envoyées par l'admin (GET /admin/images)
    const [uploading, setUploading] = useState(false);
    const [options, setOptions] = useState({materials: [], countries: []}); //valeurs déjà en base (suggestions)

    const load = () => api.get("/products").then((r) => setProducts(r.data));

    useEffect(() => {
        load();
        api.get("/categories").then((r) => setCategories(r.data));
        api.get("/admin/images").then((r) => setUploaded(r.data)).catch(() => setUploaded([]));
        api.get("/products/options").then((r) => setOptions(r.data)).catch(() => {});
    }, []);

    //un meuble déjà enregistré avec une image hors des listes reste modifiable : on ajoute son adresse
    const knownImage = [...SITE_IMAGES, ...uploaded].some((img) => img.image_url === form.image_url);
    const extraImage = form.image_url && !knownImage ? [{file: form.image_url.split("/").pop(), image_url: form.image_url}] : [];
    //« plantes » ou « Plantes » : même mot (comparaison sans majuscules ni accents, comme l'API)
    const sameText = (a, b) => a.trim().localeCompare(b.trim(), "fr", {sensitivity: "base"}) === 0;
    const isPlant = sameText(form.material, PET_SAFE_MATERIAL);

    const handleChange = (e) => {
        const {name, type, checked, value} = e.target;
        const next = {...form, [name]: type === "checkbox" ? checked : value};
        if (name === "material" && !sameText(value, PET_SAFE_MATERIAL)) next.pet_safe = false; //réservé aux plantes
        setForm(next);
    };

    //l'admin choisit une photo dans la liste (sa valeur est déjà l'adresse complète)
    const handleImageChange = (e) => {
        setImageFound(null);
        setForm({...form, image_url: e.target.value});
    };

    //l'admin envoie une nouvelle photo : elle est ajoutée à la liste et choisie tout de suite
    const handleUpload = async (e) => {
        const input = e.target;
        const file = input.files[0];
        if (!file) return;
        if (!UPLOAD_TYPES.includes(file.type)) {
            input.value = "";
            return setMessage({text: "Photo au format JPEG, PNG ou WebP seulement.", ok: false});
        }
        if (file.size > UPLOAD_MAX) {
            input.value = "";
            return setMessage({text: "Photo trop lourde : 2 Mo maximum.", ok: false});
        }
        const data = new FormData();
        data.append("image", file);
        setUploading(true);
        try {
            const r = await api.post("/admin/images", data); //axios met l'en-tête multipart/form-data
            setUploaded((list) => [...list, r.data]);
            setImageFound(null);
            setForm((current) => ({...current, image_url: r.data.image_url}));
            setMessage({text: `Photo envoyée : ${r.data.file}. Pensez au texte alternatif.`, ok: true});
        } catch (err) {
            setMessage({text: errorMessage(err), ok: false});
        } finally {
            setUploading(false);
            input.value = "";
        }
    };

    const resetForm = () => {
        setForm(EMPTY_PRODUCT);
        setEditingId(null);
        setImageFound(null);
    };

    const edit = async (id) => {
        const r = await api.get(`/products/${id}`);
        const p = r.data;
        setForm({...EMPTY_PRODUCT, ...p, dimensions: p.dimensions || "", pet_safe: p.pet_safe === 1});
        setEditingId(id);
        setImageFound(null);
        setMessage({text: "", ok: true});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        //erreur humaine évitée avant l'envoi : aucune image choisie, ou image qui ne s'affiche pas
        if (!form.image_url) {
            return setMessage({text: "Choisissez une photo dans la liste, ou envoyez-en une.", ok: false});
        }
        if (imageFound === false) {
            return setMessage({text: "Image introuvable : choisissez-en une autre.", ok: false});
        }
        //valeur absente des suggestions : on demande confirmation (faute de frappe ou vraie nouveauté ?)
        const newValues = [
            ["matériau", form.material, options.materials],
            ["pays", form.country_of_origin, options.countries],
        ].filter(([, value, known]) => !known.some((k) => sameText(k, value)));
        if (newValues.length > 0) {
            const list = newValues.map(([label, value]) => `${label} « ${value.trim()} »`).join(" et ");
            if (!window.confirm(`Nouveau ${list} : il sera ajouté aux filtres du catalogue. Confirmer ?`)) return;
        }
        const body = {...form, price: Number(form.price), stock: Number(form.stock), category_id: Number(form.category_id)};
        try {
            if (editingId) await api.put(`/admin/products/${editingId}`, body);
            else await api.post("/admin/products", body);
            setMessage({text: editingId ? "Meuble modifié." : "Meuble ajouté.", ok: true});
            resetForm();
            load();
            api.get("/products/options").then((r) => setOptions(r.data)).catch(() => {}); //nouvelle valeur éventuelle
        } catch (err) {
            setMessage({text: errorMessage(err), ok: false});
        }
    };

    const remove = async (p) => {
        if (!window.confirm(`Supprimer « ${p.name} » ?`)) return;
        try {
            await api.delete(`/admin/products/${p.product_id}`);
            setMessage({text: "Meuble supprimé.", ok: true});
            load();
        } catch (err) {
            setMessage({text: errorMessage(err), ok: false}); //ex. 409 : meuble déjà commandé
        }
    };

    const shown = lowStockOnly ? products.filter((p) => p.stock <= LOW_STOCK) : products;
    const lowCount = products.filter((p) => p.stock <= LOW_STOCK).length;

    return (
        <>
            {message.text && <p className={`message ${message.ok ? "message--ok" : "message--error"}`} role="status">{message.text}</p>}
            <form className="form form--grid" onSubmit={handleSubmit}>
                <h2 className="span-2">{editingId ? `Modifier le meuble n° ${editingId}` : "Ajouter un meuble"}</h2>
                <label>Nom<input name="name" value={form.name} onChange={handleChange} maxLength={120} required/></label>
                <label>Prix (€)<input name="price" type="number" step="0.01" min="0.01" value={form.price} onChange={handleChange} required/></label>
                <label>Stock<input name="stock" type="number" min="0" value={form.stock} onChange={handleChange} required/></label>
                <label>Pièce
                    <select name="category_id" value={form.category_id} onChange={handleChange} required>
                        <option value="">Choisir…</option>
                        {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
                    </select>
                </label>
                {/*texte libre avec suggestions (datalist) : on choisit une valeur existante ou on en écrit une nouvelle*/}
                <label>Matériau
                    <input name="material" list="materiaux" value={form.material} onChange={handleChange}
                           maxLength={40} placeholder="Choisir ou écrire…" autoComplete="off" required/>
                    <datalist id="materiaux">{options.materials.map((m) => <option key={m} value={m}/>)}</datalist>
                </label>
                <label>Pays de fabrication
                    <input name="country_of_origin" list="pays" value={form.country_of_origin} onChange={handleChange}
                           maxLength={40} placeholder="Choisir ou écrire…" autoComplete="off" required/>
                    <datalist id="pays">{options.countries.map((c) => <option key={c} value={c}/>)}</datalist>
                </label>
                <label>Dimensions<input name="dimensions" value={form.dimensions} onChange={handleChange} maxLength={60}/></label>
                <div className="image-field">
                    <label htmlFor="image_file">Image</label>
                    <select id="image_file" value={form.image_url} onChange={handleImageChange} aria-describedby="image_aide" required>
                        <option value="">Choisir une photo…</option>
                        {extraImage.map((img) => <option key={img.image_url} value={img.image_url}>{img.file}</option>)}
                        <optgroup label="Photos du site">
                            {SITE_IMAGES.map((img) => <option key={img.image_url} value={img.image_url}>{img.file}</option>)}
                        </optgroup>
                        {uploaded.length > 0 && (
                            <optgroup label="Photos envoyées">
                                {uploaded.map((img) => <option key={img.image_url} value={img.image_url}>{img.file}</option>)}
                            </optgroup>
                        )}
                    </select>
                    <label className="image-field__upload">Ou envoyer une nouvelle photo (JPEG, PNG ou WebP, 2 Mo maximum)
                        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUpload} disabled={uploading}/>
                    </label>
                    <p id="image_aide" className="note" aria-live="polite">
                        {uploading ? "Envoi de la photo…"
                            : !form.image_url ? `${SITE_IMAGES.length + uploaded.length} photos disponibles.`
                                : imageFound === false ? "Image introuvable : choisissez-en une autre."
                                    : imageFound ? "Aperçu de l’image choisie." : "Chargement de l’aperçu…"}
                    </p>
                    {form.image_url && (
                        <img className={`image-field__preview ${imageFound === false ? "image-field__preview--hidden" : ""}`}
                             src={form.image_url} alt="Aperçu de l’image choisie"
                             onLoad={() => setImageFound(true)} onError={() => setImageFound(false)}/>
                    )}
                </div>
                <label>Texte alternatif de l’image<input name="image_alt" value={form.image_alt} onChange={handleChange} maxLength={150} required/></label>
                <label className="span-2">Description<textarea name="description" rows="3" value={form.description} onChange={handleChange} maxLength={2000} required/></label>
                {/*réservé aux plantes : la case n'apparaît que si le matériau est « Plantes » (l'API le revérifie)*/}
                {isPlant && <div className="checkbox"><input id="pet_safe" type="checkbox" name="pet_safe" checked={form.pet_safe} onChange={handleChange}/><label htmlFor="pet_safe">Plante sans danger pour les animaux</label></div>}
                <div>
                    <button type="submit" className="button">{editingId ? "Enregistrer" : "Ajouter"}</button>
                    {editingId && <button type="button" className="link-button" onClick={resetForm}>Annuler</button>}
                </div>
            </form>

            <div className="toolbar">
                <div className="checkbox">
                    <input id="low_stock" type="checkbox" checked={lowStockOnly} onChange={(e) => setLowStockOnly(e.target.checked)}/>
                    <label htmlFor="low_stock">Seulement le stock faible ({lowCount})</label>
                </div>
            </div>
            <table className="table">
                <caption className="sr-only">Meubles</caption>
                <thead><tr><th scope="col">Meuble</th><th scope="col">Pièce</th><th scope="col">Prix</th><th scope="col">Stock</th><th scope="col">Actions</th></tr></thead>
                <tbody>
                {shown.map((p) => (
                    <tr key={p.product_id}>
                        <td>{p.name}</td><td>{p.category_name}</td><td>{formatPrice(p.price)}</td><td><StockBadge stock={p.stock}/></td>
                        <td>
                            <button type="button" className="link-button" onClick={() => edit(p.product_id)}>Modifier<span className="sr-only"> {p.name}</span></button>
                            <button type="button" className="link-button" onClick={() => remove(p)}>Supprimer<span className="sr-only"> {p.name}</span></button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </>
    );
};

// ===========COMMANDES=============
const OrdersTab = ({initialStatus = ""}) => {
    const [orders, setOrders] = useState(null);
    const [error, setError] = useState("");
    const [status, setStatus] = useState(initialStatus);
    const [search, setSearch] = useState("");
    const [details, setDetails] = useState({}); //détail des commandes ouvertes, par id

    //les filtres sont envoyés à l'API (?status=…&search=…) : c'est la base qui filtre
    const load = (filters = {status, search}) => {
        const params = {};
        if (filters.status) params.status = filters.status;
        if (filters.search.trim()) params.search = filters.search.trim();
        return api.get("/admin/orders", {params})
            .then((r) => { setOrders(r.data); setError(""); })
            .catch((err) => setError(errorMessage(err)));
    };

    useEffect(() => {
        load({status: initialStatus, search: ""});
    }, []); // eslint-disable-line react-hooks/exhaustive-deps -- premier chargement seulement

    const changeStatus = async (id, newStatus) => {
        try {
            await api.patch(`/admin/orders/${id}/status`, {status: newStatus});
            load();
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    const toggleDetail = async (id) => {
        if (details[id]) {
            const next = {...details};
            delete next[id];
            return setDetails(next);
        }
        try {
            const r = await api.get(`/admin/orders/${id}`);
            setDetails({...details, [id]: r.data});
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    const handleFilter = (e) => {
        e.preventDefault();
        load();
    };

    const clearFilters = () => {
        setStatus("");
        setSearch("");
        load({status: "", search: ""});
    };

    return (
        <>
            {error && <p className="message message--error" role="alert">{error}</p>}
            <form className="toolbar" role="search" onSubmit={handleFilter}>
                <label>Statut
                    <select value={status} onChange={(e) => setStatus(e.target.value)}>
                        <option value="">Tous</option>
                        {Object.entries(STATUS_LABELS).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
                    </select>
                </label>
                <label>N° de commande
                    <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} maxLength={20} placeholder="PZ-2026"/>
                </label>
                <button type="submit" className="button">Filtrer</button>
                <button type="button" className="link-button" onClick={clearFilters}>Effacer</button>
            </form>

            <p aria-live="polite" className="note">{orders === null ? "Chargement…" : `${orders.length} commande${orders.length > 1 ? "s" : ""}`}</p>
            {orders?.length > 0 && (
                <table className="table">
                    <caption className="sr-only">Commandes</caption>
                    <thead><tr><th scope="col">N°</th><th scope="col">Date</th><th scope="col">Client</th><th scope="col">Statut</th><th scope="col">Total</th><th scope="col">Actions</th></tr></thead>
                    <tbody>
                    {orders.map((o) => (
                        <tr key={o.order_id}>
                            <td>{o.order_number}</td>
                            <td>{formatDate(o.ordered_at)}</td>
                            <td>{o.email || "compte supprimé"}</td>
                            <td>{STATUS_LABELS[o.status]}</td>
                            <td>{formatPrice(o.total)}</td>
                            <td>
                                <button type="button" className="link-button" aria-expanded={Boolean(details[o.order_id])}
                                        onClick={() => toggleDetail(o.order_id)}>Détail<span className="sr-only"> de {o.order_number}</span></button>
                                {o.status === "PAID" && <button type="button" className="link-button" onClick={() => changeStatus(o.order_id, "SHIPPED")}>Marquer expédiée</button>}
                                {o.status === "SHIPPED" && <button type="button" className="link-button" onClick={() => changeStatus(o.order_id, "DELIVERED")}>Marquer livrée</button>}
                                {details[o.order_id] && (
                                    <div className="order-detail">
                                        <p><strong>Client :</strong> {details[o.order_id].email
                                            ? `${details[o.order_id].first_name} ${details[o.order_id].last_name} (${details[o.order_id].email})`
                                            : "compte supprimé (commande gardée pour la comptabilité)"}</p>
                                        <p><strong>Livraison :</strong> {details[o.order_id].shipping_address}</p>
                                        {details[o.order_id].paid_at && <p><strong>Payée le :</strong> {formatDate(details[o.order_id].paid_at)}</p>}
                                        <ul className="order-lines">
                                            {details[o.order_id].items.map((line) => (
                                                <li key={line.product_id}>{line.quantity} × {line.name} ({formatPrice(line.unit_price)})</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
            {orders?.length === 0 && <p className="state">Aucune commande ne correspond à ces filtres.</p>}
        </>
    );
};

// ===========COMPTES=============
const UsersTab = () => {
    const {user: me} = useAuth();
    const [users, setUsers] = useState([]);
    const [error, setError] = useState("");
    const load = () => api.get("/admin/users").then((r) => setUsers(r.data)).catch((err) => setError(errorMessage(err)));
    useEffect(() => { load(); }, []);

    const toggle = async (u) => {
        try {
            await api.patch(`/admin/users/${u.user_id}/${u.is_active ? "deactivate" : "activate"}`);
            load();
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    return (
        <>
            {error && <p className="message message--error" role="alert">{error}</p>}
            <table className="table">
                <caption className="sr-only">Comptes</caption>
                <thead><tr><th scope="col">Nom</th><th scope="col">E-mail</th><th scope="col">Rôle</th><th scope="col">État</th><th scope="col">Action</th></tr></thead>
                <tbody>
                {users.map((u) => (
                    <tr key={u.user_id}>
                        <td>{u.first_name} {u.last_name}</td><td>{u.email}</td><td>{u.role}</td>
                        <td>{u.is_active ? "Actif" : "Désactivé"}</td>
                        <td>{u.user_id !== me.id &&
                            <button type="button" className="link-button" onClick={() => toggle(u)}>{u.is_active ? "Désactiver" : "Réactiver"}</button>}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </>
    );
};

// ===========NEWSLETTER=============
//le nombre d'abonnés (confirmés / en attente) et le formulaire d'envoi ; l'API n'envoie qu'aux abonnés confirmés
const NewsletterTab = () => {
    const [stats, setStats] = useState(null);
    const [form, setForm] = useState({subject: "", message: ""});
    const [result, setResult] = useState({text: "", ok: true});
    const [sending, setSending] = useState(false);

    const load = () => api.get("/admin/newsletter").then((r) => setStats(r.data)).catch((err) => setResult({text: errorMessage(err), ok: false}));
    useEffect(() => { load(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        //un envoi part chez de vraies personnes : on demande une confirmation
        if (!window.confirm(`Envoyer « ${form.subject} » à ${stats?.confirmed ?? 0} abonné(s) confirmé(s) ?`)) return;
        setSending(true);
        try {
            const r = await api.post("/admin/newsletter/send", form);
            setResult({text: r.data.message, ok: true});
            setForm({subject: "", message: ""});
        } catch (err) {
            setResult({text: errorMessage(err), ok: false});
        } finally {
            setSending(false);
        }
    };

    return (
        <>
            <div className="kpis">
                <div className="kpi"><p className="kpi__label">Abonnés confirmés</p><p className="kpi__value">{stats ? stats.confirmed : "…"}</p></div>
                <div className="kpi"><p className="kpi__label">En attente de confirmation</p><p className="kpi__value">{stats ? stats.pending : "…"}</p>
                    <p className="kpi__note">Ils ne reçoivent rien tant qu’ils n’ont pas cliqué sur le lien.</p></div>
            </div>
            {result.text && <p className={`message ${result.ok ? "message--ok" : "message--error"}`} role="status">{result.text}</p>}
            <form className="form form--grid" onSubmit={handleSubmit}>
                <h2 className="span-2">Envoyer une newsletter</h2>
                <label className="span-2">Objet<input value={form.subject} onChange={(e) => setForm({...form, subject: e.target.value})} maxLength={120} required/></label>
                <label className="span-2">Message (texte simple ; une ligne vide = nouveau paragraphe)
                    <textarea rows="8" value={form.message} onChange={(e) => setForm({...form, message: e.target.value})} maxLength={5000} required/>
                </label>
                <p className="span-2 note">Le lien de désinscription est ajouté automatiquement à la fin de chaque e-mail.</p>
                <div><button type="submit" className="button" disabled={sending || !stats?.confirmed}>{sending ? "Envoi…" : "Envoyer"}</button></div>
            </form>
        </>
    );
};

// ===========JOURNAL D'AUDIT (MongoDB)=============
const AuditTab = () => {
    const [logs, setLogs] = useState([]);
    const [error, setError] = useState("");
    useEffect(() => {
        api.get("/admin/audit").then((r) => setLogs(r.data)).catch((err) => setError(errorMessage(err)));
    }, []);

    return (
        <>
            {error && <p className="message message--error" role="alert">{error}</p>}
            <table className="table">
                <caption className="sr-only">50 derniers événements</caption>
                <thead><tr><th scope="col">Date</th><th scope="col">Événement</th><th scope="col">E-mail</th><th scope="col">IP</th></tr></thead>
                <tbody>
                {logs.map((l, i) => (
                    <tr key={i}>
                        <td>{new Date(l.created_at).toLocaleString("fr-FR")}</td><td>{l.type}</td><td>{l.email || "—"}</td><td>{l.ip}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </>
    );
};

const TABS = {dashboard: "Vue d’ensemble", products: "Meubles", orders: "Commandes", users: "Comptes", newsletter: "Newsletter", audit: "Journal"};

// La page d'administration : un titre, des onglets (role="tab" pour le lecteur d'écran) et l'onglet choisi.
// openTab permet à la vue d'ensemble d'ouvrir un autre onglet déjà filtré (ex. commandes à expédier).
const Admin = () => {
    const {user} = useAuth();
    const [tab, setTab] = useState("dashboard");
    //options passées à l'onglet ouvert depuis la vue d'ensemble (ex. commandes déjà filtrées sur « Payée »)
    const [tabOptions, setTabOptions] = useState({});

    const openTab = (key, options = {}) => {
        setTabOptions(options);
        setTab(key);
    };

    return (
        <div className="admin">
            <title>Administration · Pure Zen</title>
            <p className="eyebrow">Espace administrateur · {user.email}</p>
            <h1>Tableau de bord</h1>
            <p className="note">L’état de la boutique en un coup d’œil : ventes, commandes, stock et comptes.</p>
            <div className="tabs" role="tablist">
                {Object.entries(TABS).map(([key, label]) => (
                    <button key={key} type="button" role="tab" aria-selected={tab === key}
                            className={tab === key ? "tab tab--active" : "tab"} onClick={() => openTab(key)}>{label}</button>
                ))}
            </div>
            {/*key : l'onglet repart de zéro quand on l'ouvre avec d'autres options*/}
            {tab === "dashboard" && <DashboardTab openTab={openTab}/>}
            {tab === "products" && <ProductsTab key={JSON.stringify(tabOptions)} initialLowStock={Boolean(tabOptions.lowStock)}/>}
            {tab === "orders" && <OrdersTab key={JSON.stringify(tabOptions)} initialStatus={tabOptions.status || ""}/>}
            {tab === "users" && <UsersTab/>}
            {tab === "newsletter" && <NewsletterTab/>}
            {tab === "audit" && <AuditTab/>}
        </div>
    );
};

export default Admin;

/* En résumé : l’admin voit l’essentiel en un coup d’œil, et tout ce qu’il peut faire est vérifié une deuxième fois par l’API. */
