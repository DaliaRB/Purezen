/*
 * Un champ mot de passe avec un bouton « Afficher / Masquer », pour vérifier ce qu’on a tapé
 * (recommandé par la CNIL et utile sur téléphone, où les fautes de frappe sont fréquentes).
 * Le bouton change seulement le type du champ (password ↔ text) : le mot de passe ne quitte pas le navigateur.
 * Accessibilité : aria-label donne le nom complet (« Afficher le mot de passe », il commence par le texte visible),
 * aria-pressed dit au lecteur d’écran si le mot de passe est visible, aria-controls relie le bouton au champ.
 * Toutes les autres propriétés (name, value, onChange, aria-invalid…) sont transmises au champ.
 *
 * In English: Password field with a show / hide toggle button.
 */
import {useState} from "react";

// Un champ mot de passe réutilisable. useState garde « visible ou pas » ;
// cliquer sur le bouton inverse cette valeur, et React réaffiche le champ avec type « text » ou « password ».
const PasswordInput = ({id, ...inputProps}) => {
    const [visible, setVisible] = useState(false);

    return (
        <div className="password-field">
            <input id={id} type={visible ? "text" : "password"} {...inputProps}/>
            <button type="button" className="password-field__toggle" onClick={() => setVisible(!visible)}
                    aria-pressed={visible} aria-controls={id}
                    aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
                {visible ? "Masquer" : "Afficher"}
            </button>
        </div>
    );
};

export default PasswordInput;
