/* ===== À DIRE À L'ORAL =====
 * La carte d'un meuble : composant réutilisé dans le catalogue et les pages pièces (composant « Carte produit » du Figma).
 * alt = image_alt de la base (RGAA) ; loading="lazy" : l'image se charge quand on arrive dessus (éco-conception).
 * Badge « Rupture de stock » si stock = 0.
 * ===== */
//carte d'un meuble (composant « Carte produit » du Figma)
import {Link} from "react-router-dom";
import {productPath} from "../routes/path";
import {formatPrice} from "../utils/format";

const ProductCard = ({product}) => (
    <article className="card">
        <Link to={productPath(product.product_id)} className="card__link">
            <div className="card__image">
                <img src={product.image_url} alt={product.image_alt} loading="lazy" width="300" height="384"/>
                {product.stock === 0 && <span className="badge badge--out">Rupture de stock</span>}
            </div>
            <p className="card__meta">{[product.category_name, product.material].filter(Boolean).join(" · ")}</p>
            <h2 className="card__name">{product.name}</h2>
            <p className="card__price">{formatPrice(product.price)}</p>
            {product.pet_safe === 1 && <span className="badge">Sans danger pour les animaux</span>}
        </Link>
    </article>
);

export default ProductCard;
