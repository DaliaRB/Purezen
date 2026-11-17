/*
 * Configuration de Jest : environnement Node, pas de transformation (modules ES natifs).
 * Lancer : npm test (les tests) ou npm run test:coverage (le pourcentage de code testé).
 */
//Jest en modules ES (import/export), sans transformation
export default {
    testEnvironment: "node",
    transform: {},
};
