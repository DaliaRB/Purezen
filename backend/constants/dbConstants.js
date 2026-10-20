//carnet de question pour sql, left join garde les piece vide ,
// on range en goup by par piles et dans chaque compte les meuble
// si ca vaut zero 'bientot ' apparaitra
//on trie par unniver et apres par order d' affachichage
// C. obligatoir car il exisiste aussi dans products
export const FIND_ALL_CATEGORIES=`
   SELECT c.category_id,
          c.name,
          c.universe,
          c.display_order,
          COUNT(p.product_id) AS product_count
   FROM categories AS c
           LEFT JOIN products AS p ON p.category_id = c.category_id
   GROUP BY c.category_id, c.display_order
   ORDER BY c.universe, c.display_order
`;


