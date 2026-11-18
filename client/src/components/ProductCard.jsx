/*
 * La carte d’un meuble, réutilisée dans le catalogue et dans chaque pièce.
 * Le texte alternatif de la photo vient de la base (image_alt), et le nom du meuble est un titre h2.
 *
 * In English: Product card reused by the catalogue and room pages.
 */
//carte d'un meuble (composant « Carte produit » du Figma)
import {Link} from "react-router-dom";
import {productPath} from "../routes/path";
import {formatPrice} from "../utils/format";

// La carte d'un meuble dans les grilles (catalogue, pièce, accueil) : photo, pièce, matériau, nom, prix,
// et un lien vers la fiche. Reçoit le meuble par la prop « product ».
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
