/*
 * La carte d’un meuble, utilisée dans le catalogue, les pièces et l’accueil.
 *
 * In English: Product card reused by the catalogue and room pages.
 */
import {Link} from "react-router-dom";
import {productPath} from "../routes/path";
import {formatPrice} from "../utils/format";

// La carte d’un meuble : photo, nom, matériau, prix et lien vers la fiche.
// Le titre est un h2 dans le catalogue et un h3 sur l’accueil.
const ProductCard = ({product, headingLevel = 2}) => {
    const Title = headingLevel === 3 ? "h3" : "h2";
    return (
    <article className="card">
        <Link to={productPath(product.product_id)} className="card__link">
            <div className="card__image">
                <img src={product.image_url} alt={product.image_alt} loading="lazy" width="300" height="384"/>
                {product.stock === 0 && <span className="badge badge--out">Rupture de stock</span>}
            </div>
            <p className="card__meta">{[product.category_name, product.material].filter(Boolean).join(" · ")}</p>
            <Title className="card__name">{product.name}</Title>
            <p className="card__price">{formatPrice(product.price)}</p>
            {product.pet_safe === 1 && <span className="badge">Sans danger pour les animaux</span>}
        </Link>
    </article>
    );
};

export default ProductCard;
