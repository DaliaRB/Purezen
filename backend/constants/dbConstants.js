//carnet de question pour sql, left join garde les piece vide ,
// on range en goup by par piles et dans chaque compte les meuble
// si ca vaut zero 'bientot ' apparaitra
//on trie par unniver et apres par order d' affachichage
// C. obligatoir car il exisiste aussi dans products
export const FIND_ALL_CATEGORIES = `
    SELECT c.category_id,
           c.name,
           c.universe,
           c.display_order,
           COUNT(p.product_id) AS product_count
    FROM categories AS c
             LEFT JOIN products AS p ON p.category_id = c.category_id
    GROUP BY c.category_id, c.name, c.universe, c.display_order
    ORDER BY c.universe, c.display_order
`;

//prend les colonnes utiles pour la grille du catalogue dans la table produit ajouter le nom des pieces dans son univer ,
// joindre les categories sans left car meuble forcement a une piece, on na mis fk, trier par nom,

export const FIND_ALL_PRODUCTS = `
    SELECT p.product_id,
           p.name,
           p.price,
           p.stock,
           p.material,
           p.country_of_origin,
           p.image_url,
           p.image_alt,
           p.pet_safe,
           c.name AS category_name,
           c.universe
    FROM products AS p
             JOIN categories AS c ON c.category_id = p.category_id
    WHERE (? IS NULL OR c.universe = ?)
    ORDER BY p.name

`;
