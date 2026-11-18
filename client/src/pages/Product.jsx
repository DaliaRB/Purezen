/*
 * La fiche d’un meuble : photo, matière, dimensions, pays de fabrication et stock.
 * On ne peut pas ajouter plus que le stock au panier. Si le meuble n’existe pas, l’API répond 404 et j’affiche un message.
 *
 * In English: Product page with details and “add to cart”.
 */
//fiche produit : GET /products/:id
import {useEffect, useState} from "react";
import {Link, useParams} from "react-router-dom";
import api, {errorMessage} from "../axios/axiosConfig";
import {useCart} from "../context/CartContext";
import {formatPrice, UNIVERSE_LABELS} from "../utils/format";
import {CLIENT_PATHS, roomPath} from "../routes/path";

// La fiche d'un meuble : l'id vient de l'URL (/produits/:id), on demande le meuble à l'API,
// puis on affiche photo, matériau, dimensions, origine, stock et « Ajouter au panier » (quantité limitée au stock).
const Product = () => {
    const {id} = useParams();
    const {addToCart} = useCart();
    //la réponse de l'API est rangée avec l'id qu'elle concerne : si l'id de l'URL change, on sait qu'on charge
    const [result, setResult] = useState({id: null, product: null, error: ""});
    const [quantity, setQuantity] = useState(1);
    const [added, setAdded] = useState(false);

    useEffect(() => {
        let active = true; //si on quitte la page avant la réponse, on l'ignore
        api.get(`/products/${id}`)
            .then((response) => active && setResult({id, product: response.data, error: ""}))
            .catch((err) => active && setResult({id, product: null, error: errorMessage(err, "Ce meuble est indisponible.")}));
        return () => {
            active = false;
        };
    }, [id]);

    if (result.id !== id) return <p className="state">Chargement…</p>;
    if (result.error) return <p className="message message--error" role="alert">{result.error}</p>;
    const {product} = result;

    const handleAdd = () => {
        addToCart(product, quantity);
        setAdded(true);
    };

    return (
        <div className="product">
            <nav aria-label="Fil d’Ariane" className="breadcrumb">
                <Link to={CLIENT_PATHS.catalogue}>Catalogue</Link> / <Link
                to={`${CLIENT_PATHS.catalogue}?universe=${product.universe}`}>{UNIVERSE_LABELS[product.universe]}</Link> / <Link
                to={roomPath(product.category_id)}>{product.category_name}</Link> / {product.name}
            </nav>
            <div className="product__layout">
                <img className="product__image" src={product.image_url} alt={product.image_alt} width="600" height="768"/>
                <div>
                    <p className="eyebrow">{product.category_name} · {product.material}</p>
                    <title>{`${product.name} · Pure Zen`}</title>
                    <h1>{product.name}</h1>
                    <p className="product__price">{formatPrice(product.price)}</p>
                    <p className="badges">
                        <span className="badge">Fabriqué au / en {product.country_of_origin}</span>
                        {product.stock > 0
                            ? <span className="badge badge--ok">En stock ({product.stock})</span>
                            : <span className="badge badge--out">Rupture de stock</span>}
                        {product.pet_safe === 1 && <span className="badge">Sans danger pour les animaux</span>}
                    </p>
                    <p>{product.description}</p>
                    <dl className="specs">
                        <dt>Dimensions</dt><dd>{product.dimensions || "—"}</dd>
                        <dt>Matériau</dt><dd>{product.material}</dd>
                        <dt>Pays de fabrication</dt><dd>{product.country_of_origin}</dd>
                    </dl>

                    {product.stock > 0 && (
                        <div className="product__buy">
                            <label>Quantité
                                <input type="number" min="1" max={Math.min(product.stock, 10)} value={quantity}
                                       onChange={(e) => setQuantity(Math.max(1, Math.min(Number(e.target.value) || 1, product.stock, 10)))}/>
                            </label>
                            <button type="button" className="button" onClick={handleAdd}>Ajouter au panier</button>
                        </div>
                    )}
                    {added && (
                        <p className="message message--ok" role="status">
                            Ajouté au panier. <Link to={CLIENT_PATHS.cart}>Voir le panier</Link>
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Product;

/* En résumé : toutes les informations utiles avant d’acheter, comme le promettait le constat de départ. */
