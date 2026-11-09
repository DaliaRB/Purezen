/* ===== À DIRE À L'ORAL =====
 * Configuration de Jest (reprise du formateur) : environnement Node, pas de transformation (modules ES natifs).
 * Lancer : npm test (les tests) ou npm run test:coverage (le pourcentage de code testé).
 * ===== */
//comme le prof : Jest en modules ES (import/export), sans transformation
export default {
    testEnvironment: "node",
    transform: {},
};
