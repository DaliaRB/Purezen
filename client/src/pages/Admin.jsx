/* ===== À DIRE À L’ORAL =====
 * L’administration en quatre onglets : les meubles, les commandes, les comptes et le journal.
 * Supprimer un meuble déjà commandé est refusé par l’API (409) : je garde l’historique des commandes.
 * Un admin ne voit pas de bouton pour se désactiver lui-même, et l’API le refuse de toute façon.
 *
 * In English: Admin page: furniture, orders, accounts and audit journal.
 * ===== */
//espace administrateur : meubles, commandes, comptes, journal d'audit
// chaque appel passe par les routes /admin de l'API, protégées par authenticate + authorizeRoles("ADMIN")
import {useEffect, useState} from "react";
import api, {errorMessage} from "../axios/axiosConfig";
import {formatPrice, STATUS_LABELS} from "../utils/format";
import {useAuth} from "../context/AuthContext";

const EMPTY_PRODUCT = {
    name: "", description: "", price: "", stock: 0, dimensions: "", material: "", country_of_origin: "",
    image_url: "/images/products/", image_alt: "", pet_safe: false, category_id: "",
};

// ===========MEUBLES=============
const ProductsTab = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(EMPTY_PRODUCT);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState({text: "", ok: true});

    const load = () => api.get("/products").then((r) => setProducts(r.data));

    useEffect(() => {
        load();
        api.get("/categories").then((r) => setCategories(r.data));
    }, []);

    const handleChange = (e) => {
        const {name, type, checked, value} = e.target;
        setForm({...form, [name]: type === "checkbox" ? checked : value});
    };

    const edit = async (id) => {
        const r = await api.get(`/products/${id}`);
        const p = r.data;
        setForm({...EMPTY_PRODUCT, ...p, dimensions: p.dimensions || "", pet_safe: p.pet_safe === 1});
        setEditingId(id);
        setMessage({text: "", ok: true});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const body = {...form, price: Number(form.price), stock: Number(form.stock), category_id: Number(form.category_id)};
        try {
            if (editingId) await api.put(`/admin/products/${editingId}`, body);
            else await api.post("/admin/products", body);
            setMessage({text: editingId ? "Meuble modifié." : "Meuble ajouté.", ok: true});
            setForm(EMPTY_PRODUCT);
            setEditingId(null);
            load();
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
                <label>Matériau<input name="material" value={form.material} onChange={handleChange} maxLength={60} required/></label>
                <label>Pays de fabrication<input name="country_of_origin" value={form.country_of_origin} onChange={handleChange} maxLength={60} required/></label>
                <label>Dimensions<input name="dimensions" value={form.dimensions} onChange={handleChange} maxLength={60}/></label>
                <label>Image (/images/products/…)<input name="image_url" value={form.image_url} onChange={handleChange} maxLength={255} required/></label>
                <label>Texte alternatif de l’image<input name="image_alt" value={form.image_alt} onChange={handleChange} maxLength={150} required/></label>
                <label className="span-2">Description<textarea name="description" rows="3" value={form.description} onChange={handleChange} maxLength={2000} required/></label>
                <div className="checkbox"><input id="pet_safe" type="checkbox" name="pet_safe" checked={form.pet_safe} onChange={handleChange}/><label htmlFor="pet_safe">Sans danger pour les animaux</label></div>
                <div>
                    <button type="submit" className="button">{editingId ? "Enregistrer" : "Ajouter"}</button>
                    {editingId && <button type="button" className="link-button" onClick={() => { setForm(EMPTY_PRODUCT); setEditingId(null); }}>Annuler</button>}
                </div>
            </form>

            <table className="table">
                <caption className="sr-only">Meubles</caption>
                <thead><tr><th scope="col">Meuble</th><th scope="col">Pièce</th><th scope="col">Prix</th><th scope="col">Stock</th><th scope="col">Actions</th></tr></thead>
                <tbody>
                {products.map((p) => (
                    <tr key={p.product_id}>
                        <td>{p.name}</td><td>{p.category_name}</td><td>{formatPrice(p.price)}</td><td>{p.stock}</td>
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
const OrdersTab = () => {
    const [orders, setOrders] = useState([]);
    const [error, setError] = useState("");
    const load = () => api.get("/admin/orders").then((r) => setOrders(r.data)).catch((err) => setError(errorMessage(err)));
    useEffect(() => { load(); }, []);

    const changeStatus = async (id, status) => {
        try {
            await api.patch(`/admin/orders/${id}/status`, {status});
            load();
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    return (
        <>
            {error && <p className="message message--error" role="alert">{error}</p>}
            <table className="table">
                <caption className="sr-only">Commandes</caption>
                <thead><tr><th scope="col">N°</th><th scope="col">Client</th><th scope="col">Statut</th><th scope="col">Total</th><th scope="col">Action</th></tr></thead>
                <tbody>
                {orders.map((o) => (
                    <tr key={o.order_id}>
                        <td>{o.order_number}</td>
                        <td>{o.email || "compte supprimé"}</td>
                        <td>{STATUS_LABELS[o.status]}</td>
                        <td>{formatPrice(o.total)}</td>
                        <td>
                            {o.status === "PAID" && <button type="button" className="link-button" onClick={() => changeStatus(o.order_id, "SHIPPED")}>Marquer expédiée</button>}
                            {o.status === "SHIPPED" && <button type="button" className="link-button" onClick={() => changeStatus(o.order_id, "DELIVERED")}>Marquer livrée</button>}
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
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

const TABS = {products: "Meubles", orders: "Commandes", users: "Comptes", audit: "Journal"};

const Admin = () => {
    const [tab, setTab] = useState("products");
    return (
        <div className="admin">
            <title>Administration · Pure Zen</title>
            <h1>Administration</h1>
            <div className="tabs" role="tablist">
                {Object.entries(TABS).map(([key, label]) => (
                    <button key={key} type="button" role="tab" aria-selected={tab === key}
                            className={tab === key ? "tab tab--active" : "tab"} onClick={() => setTab(key)}>{label}</button>
                ))}
            </div>
            {tab === "products" && <ProductsTab/>}
            {tab === "orders" && <OrdersTab/>}
            {tab === "users" && <UsersTab/>}
            {tab === "audit" && <AuditTab/>}
        </div>
    );
};

export default Admin;

/* En résumé : tout ce que l’admin peut faire est vérifié une deuxième fois par l’API. */
