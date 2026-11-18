/*
 * Les réglages des tests de bout en bout (Playwright).
 * Un vrai navigateur (le Google Chrome de l'ordinateur, channel "chrome") ouvre le VRAI site lancé avec Docker
 * (docker compose up -d) : rien n'est simulé, ni l'API, ni MySQL, ni Mailpit.
 * Les tests unitaires (Jest, Vitest) vérifient une pièce à la fois ; ceux-ci vérifient que tout marche ensemble.
 *
 * In English: Playwright end-to-end configuration, against the real Docker site.
 */
import {defineConfig} from "@playwright/test";

export default defineConfig({
    testDir: "./tests",
    timeout: 30_000,
    fullyParallel: false,
    workers: 1, //un test après l'autre : ils partagent la même base (et l'API limite à 5 inscriptions par heure)
    reporter: [["list"], ["html", {open: "never"}]], //liste dans le terminal + rapport HTML (npm run rapport)
    use: {
        baseURL: process.env.E2E_URL || "http://localhost:3000", //le site servi par Nginx dans Docker
        channel: "chrome", //le Chrome déjà installé : pas de navigateur à télécharger
        locale: "fr-FR",
        screenshot: "only-on-failure", //une capture d'écran si un test échoue, pour comprendre pourquoi
        trace: "retain-on-failure",
    },
    projects: [
        {name: "ordinateur", use: {viewport: {width: 1280, height: 800}}},
        {name: "téléphone", use: {viewport: {width: 375, height: 812}, isMobile: true, hasTouch: true}},
    ],
});
