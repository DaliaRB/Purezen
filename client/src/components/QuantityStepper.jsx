/*
 * Le sélecteur de quantité « − 1 + » de ma maquette Figma (fiche produit et panier).
 * Le champ reste un vrai champ numérique (on peut taper un nombre), les boutons − et + l’entourent.
 * La valeur reste toujours entre 1 et max (le stock, 10 au maximum) : impossible de demander plus que le stock.
 * Chaque bouton a un nom pour le lecteur d’écran (« Diminuer la quantité de Chaise Hinoki »).
 *
 * In English: Accessible quantity stepper (− input +), bounded between 1 and max.
 */
// Props : value (nombre actuel), max (stock disponible), onChange(nouvelle valeur), label (nom du meuble, pour les lecteurs d'écran), id.
const QuantityStepper = ({value, max, onChange, label, id}) => {
    const limit = Math.max(1, Math.min(max, 10));
    //garde la valeur entre 1 et la limite, quoi qu'on tape ou qu'on clique
    const set = (n) => onChange(Math.max(1, Math.min(Number(n) || 1, limit)));

    return (
        <div className="stepper">
            <label htmlFor={id} className="sr-only">Quantité de {label}</label>
            <button type="button" className="stepper__button" onClick={() => set(value - 1)} disabled={value <= 1}
                    aria-label={`Diminuer la quantité de ${label}`}>−</button>
            <input id={id} type="number" min="1" max={limit} value={value} onChange={(e) => set(e.target.value)}/>
            <button type="button" className="stepper__button" onClick={() => set(value + 1)} disabled={value >= limit}
                    aria-label={`Augmenter la quantité de ${label}`}>+</button>
        </div>
    );
};

export default QuantityStepper;
