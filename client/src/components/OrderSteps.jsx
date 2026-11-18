/*
 * Le suivi d'une commande en trois étapes : Payée → Expédiée → Livrée.
 * Chaque étape est un élément de liste ; l'étape actuelle porte aria-current="step" pour les lecteurs d'écran.
 * Une commande en attente de paiement, annulée ou remboursée n'a pas d'étapes : on affiche seulement son statut.
 *
 * In English: Order progress tracker (paid → shipped → delivered), accessible to screen readers.
 */
import {STATUS_LABELS} from "../utils/format";

const STEPS = ["PAID", "SHIPPED", "DELIVERED"];

// Reçoit le statut d'une commande (prop « status ») et affiche les étapes Payée → Expédiée → Livrée.
const OrderSteps = ({status}) => {
    const current = STEPS.indexOf(status);

    //hors du parcours normal (en attente, annulée, remboursée) : un simple texte
    if (current === -1) {
        return <span className={`order-status order-status--${status.toLowerCase()}`}>{STATUS_LABELS[status]}</span>;
    }

    return (
        <ol className="steps" aria-label={`Suivi : ${STATUS_LABELS[status]}`}>
            {STEPS.map((step, index) => (
                <li key={step}
                    className={index <= current ? "steps__item steps__item--done" : "steps__item"}
                    aria-current={index === current ? "step" : undefined}>
                    {STATUS_LABELS[step]}
                </li>
            ))}
        </ol>
    );
};

export default OrderSteps;
