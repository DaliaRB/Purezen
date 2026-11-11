/* ===== À DIRE À L'ORAL =====
 * L'ensō du Figma : un cercle tracé d'un seul geste, laissé ouvert (symbole zen).
 * Dessiné en SVG : léger, net sur tous les écrans, et décoratif (aria-hidden : le lecteur d'écran l'ignore).
 * Les angles 0,5 et 6 radians viennent du Figma (arcData de l'ellipse « Ensō »).
 * ===== */
//cercle ouvert dessiné en SVG, comme l'ellipse « Ensō » du Figma
const START = 0.5; //angle de départ (radians, sens des aiguilles d'une montre)
const END = 6; //angle de fin : il reste une ouverture d'environ 16°

const point = (angle, r) => [50 + r * Math.cos(angle), 50 + r * Math.sin(angle)];

const Enso = ({size = 72, className = ""}) => {
    const r = 48.75; //milieu du trait (rayon 50, trait de 2,5 %)
    const [x1, y1] = point(START, r);
    const [x2, y2] = point(END, r);
    return (
        <svg className={`enso ${className}`} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
            <path d={`M ${x1} ${y1} A ${r} ${r} 0 1 1 ${x2} ${y2}`} fill="none" stroke="currentColor" strokeWidth="1.25"/>
        </svg>
    );
};

export default Enso;
