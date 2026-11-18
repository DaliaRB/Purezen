// Captures haute résolution pour la diapo (pas un test) :
//   COMPTES=<fichier privé des comptes de test> node captures-diapo.mjs <dossier de sortie>
// Les mots de passe sont lus dans ce fichier privé (hors du dépôt), jamais écrits dans ce script.
import {chromium} from "@playwright/test";
import {readFileSync} from "node:fs";
const out = process.argv[2];
if (!process.env.COMPTES) throw new Error("Indiquez le fichier des comptes de test : COMPTES=… node captures-diapo.mjs <dossier>");
const comptes = readFileSync(process.env.COMPTES, "utf8");
const pwd = (email) => comptes.split("\n").find((l) => l.includes(email)).split("|")[3].trim();
const URL = "http://localhost:3000";
const browser = await chromium.launch({channel: "chrome"});
async function shot(name, {width, height, scale, path, email, before}) {
    const ctx = await browser.newContext({viewport: {width, height}, deviceScaleFactor: scale, locale: "fr-FR", isMobile: width < 500, hasTouch: width < 500});
    await ctx.addInitScript(() => { localStorage.setItem("purezen-cookies-info", "ok"); });
    const page = await ctx.newPage();
    if (email) {
        await page.goto(URL + "/connexion");
        await page.getByLabel("E-mail").fill(email);
        await page.getByLabel(/^Mot de passe/).fill(pwd(email));
        await page.getByRole("button", {name: "Se connecter"}).click();
        await page.waitForURL((u) => !u.pathname.startsWith("/connexion"));
    }
    await page.goto(URL + path);
    await page.waitForLoadState("networkidle");
    if (before) await before(page);
    await page.waitForTimeout(800);
    await page.screenshot({path: `${out}/${name}.png`});
    await ctx.close();
}
await shot("accueil-ordinateur", {width: 1440, height: 900, scale: 1.4, path: "/"});
await shot("accueil-telephone", {width: 375, height: 812, scale: 2, path: "/"});
await shot("admin-tableau-de-bord", {width: 1280, height: 900, scale: 2, path: "/admin", email: "admin@purezen.test"});
await shot("admin-journal", {width: 1280, height: 800, scale: 1.5, path: "/admin", email: "admin@purezen.test",
    before: async (p) => { await p.getByRole("tab", {name: "Journal"}).click(); await p.waitForTimeout(800); }});
await shot("client-mon-compte", {width: 1280, height: 900, scale: 2, path: "/compte/commandes", email: "lea@purezen.test"});
await shot("site-accueil-haut", {width: 1440, height: 1279, scale: 1, path: "/"});
await browser.close();
console.log("ok");
