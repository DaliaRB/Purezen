/*
 * Le sélecteur de quantité « − 1 + », limité au stock.
 *
 * In English. Accessible quantity stepper, − input +, bounded between 1 and max.
 */
// Les props. value est le nombre actuel. max est le stock disponible. onChange reçoit la nouvelle valeur.
// label est le nom du meuble, lu par les lecteurs d'écran. id relie le champ à son label.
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
