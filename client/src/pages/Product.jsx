/*
 * La fiche d’un meuble, dans l’ordre de ma maquette Figma : photo à gauche ; à droite la pièce et le matériau, le nom,
 * le prix, les badges, la description, le sélecteur « − 1 + » avec « Ajouter au panier », puis les caractéristiques.
 * En dessous, « Pour aller avec » : d’autres meubles de la même pièce (GET /categories/:id).
 * On ne peut pas ajouter plus que le stock au panier. Si le meuble n’existe pas, l’API répond 404 et j’affiche un message.
 *
 * In English: Product page with details and “add to cart”.
 */
//fiche produit : GET /products/:id
import {useEffect, useState} from "react";
import {Link, useParams} from "react-router-dom";
import api, {errorMessage} from "../axios/axiosConfig";
import {useCart} from "../context/CartContext";
import {formatPrice} from "../utils/format";
import ProductCard from "../components/ProductCard";
import QuantityStepper from "../components/QuantityStepper";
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
            .then((response) => {
                if (!active) return;
                setResult({id, product: response.data, error: ""});
                setQuantity(1); //nouveau meuble (lien « Pour aller avec ») : on repart d'une quantité de 1
                setAdded(false);
            })
            .catch((err) => active && setResult({id, product: null, error: errorMessage(err, "Ce meuble est indisponible.")}));
        return () => {
            active = false;
        };
    }, [id]);

    //« Pour aller avec » : jusqu'à 4 autres meubles de la même pièce (la section ne s'affiche pas s'il n'y en a pas)
    const [related, setRelated] = useState([]);
    const categoryId = result.product?.category_id;
    useEffect(() => {
        if (!categoryId) return;
        let active = true;
        api.get(`/categories/${categoryId}`)
            .then((response) => active && setRelated(response.data.products.filter((p) => String(p.product_id) !== String(id)).slice(0, 4)))
            .catch(() => active && setRelated([]));
        return () => {
            active = false;
        };
    }, [categoryId, id]);

    if (result.id !== id) return <p className="state">Chargement…</p>;
    if (result.error) return <p className="message message--error" role="alert">{result.error}</p>;
    const {product} = result;

    const handleAdd = () => {
        addToCart(product, quantity);
        setAdded(true);
    };

    return (
        <div className="product">
            <title>{`${product.name} · Pure Zen`}</title>
            <nav aria-label="Fil d’Ariane" className="breadcrumb">
                <Link to={CLIENT_PATHS.home}>Accueil</Link> / <Link to={CLIENT_PATHS.catalogue}>Catalogue</Link> / <Link
                to={roomPath(product.category_id)}>{product.category_name}</Link> / <span aria-current="page">{product.name}</span>
            </nav>
            <div className="product__layout">
                <img className="product__image" src={product.image_url} alt={product.image_alt} width="600" height="768"/>
                <div className="product__info">
                    <p className="eyebrow">{product.category_name} · {product.material}</p>
                    <h1 className="page-title">{product.name}</h1>
                    <p className="product__price">{formatPrice(product.price)}</p>
                    <p className="badges">
                        <span className="badge">Fabriqué au / en {product.country_of_origin}</span>
                        {product.stock > 0
                            ? <span className="badge badge--ok">En stock ({product.stock})</span>
                            : <span className="badge badge--out">Rupture de stock</span>}
                        {product.pet_safe === 1 && <span className="badge">Sans danger pour les animaux</span>}
                    </p>
                    <p className="product__description">{product.description}</p>

                    {product.stock > 0 && (
                        <div className="product__buy">
                            <QuantityStepper id="quantite" value={quantity} max={product.stock} onChange={setQuantity} label={product.name}/>
                            <button type="button" className="button" onClick={handleAdd}>Ajouter au panier</button>
                        </div>
                    )}
                    {added && (
                        <p className="message message--ok" role="status">
                            Ajouté au panier. <Link to={CLIENT_PATHS.cart}>Voir le panier</Link>
                        </p>
                    )}
                    <dl className="specs">
                        <div><dt>Dimensions</dt><dd>{product.dimensions || "—"}</dd></div>
                        <div><dt>Matériau</dt><dd>{product.material}</dd></div>
                        <div><dt>Pays de fabrication</dt><dd>{product.country_of_origin}</dd></div>
                    </dl>
                </div>
            </div>

            {related.length > 0 && (
                <section className="related" aria-labelledby="pour-aller-avec">
                    <p className="eyebrow">Dans la même pièce</p>
                    <h2 id="pour-aller-avec">Pour aller avec</h2>
                    <div className="grid grid--4">
                        {related.map((p) => <ProductCard key={p.product_id} product={p} headingLevel={3}/>)}
                    </div>
                </section>
            )}
        </div>
    );
};

export default Product;

/* En résumé : toutes les informations utiles avant d’acheter, comme le promettait le constat de départ. */
