/*
 * L’ensō de mon Figma : un cercle zen tracé d’un seul geste et laissé ouvert.
 * Je le dessine en SVG, avec les mêmes angles que dans Figma. Il est décoratif, donc aria-hidden : le lecteur d’écran l’ignore.
 *
 * In English: The open zen circle from the Figma design, drawn in SVG.
 */
//cercle ouvert dessiné en SVG, comme l'ellipse « Ensō » du Figma
const START = 0.5; //angle de départ (radians, sens des aiguilles d'une montre)
const END = 6; //angle de fin : il reste une ouverture d'environ 16°

// Calcule un point (x, y) sur un cercle à partir d'un angle : sert à dessiner l'arc de l'ensō.
const point = (angle, r) => [50 + r * Math.cos(angle), 50 + r * Math.sin(angle)];

// Dessine l'ensō, le cercle zen tracé d'un seul geste, en SVG (léger, net à toutes les tailles).
// Il est décoratif : aria-hidden pour que le lecteur d'écran l'ignore.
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
