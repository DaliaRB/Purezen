/*
 * Un champ mot de passe avec un bouton pour l’afficher ou le masquer.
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
