/*
 * Les boutons de pagination du catalogue : « Précédent », les numéros de page, « Suivant ».
 * Accessibilité : une balise <nav> nommée « Pagination », la page actuelle porte aria-current="page",
 * et les boutons impossibles (Précédent sur la page 1) sont désactivés.
 * Le composant ne charge rien lui-même : il dit seulement quelle page on veut (onChange).
 *
 * In English: Accessible pagination controls (previous, page numbers, next).
 */
const Pagination = ({page, pages, onChange}) => {
    if (pages <= 1) return null; //une seule page : pas de boutons

    const numbers = Array.from({length: pages}, (_, i) => i + 1);
    return (
        <nav className="pagination" aria-label="Pagination">
            <button type="button" className="pagination__step" onClick={() => onChange(page - 1)} disabled={page <= 1}>
                Précédent
            </button>
            <ol className="pagination__pages">
                {numbers.map((n) => (
                    <li key={n}>
                        <button type="button" className={n === page ? "pagination__page pagination__page--current" : "pagination__page"}
                                onClick={() => onChange(n)} aria-current={n === page ? "page" : undefined} aria-label={`Page ${n}`}>
                            {n}
                        </button>
                    </li>
                ))}
            </ol>
            <button type="button" className="pagination__step" onClick={() => onChange(page + 1)} disabled={page >= pages}>
                Suivant
            </button>
        </nav>
    );
};

export default Pagination;
