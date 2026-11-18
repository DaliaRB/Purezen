/*
 * Tests de bout en bout, côté VISITEUR (sans compte) : un vrai navigateur clique sur le vrai site.
 * Chaque test suit un parcours d'utilisateur : accueil → fiche → panier, filtres du catalogue, pages protégées.
 * Les sélecteurs passent par ce que voit la personne (rôles, textes, libellés) : si le site devient moins
 * accessible (un bouton sans nom, par exemple), le test le remarque aussi.
 *
 * In English: End-to-end tests for a visitor (home, best sellers, cart, catalogue filter, protected pages).
 */
import {expect, test} from "@playwright/test";

test.describe("Visiteur", () => {

    // Les meilleures ventes viennent de GET /products/best-sellers (SQL : SUM des quantités vendues).
    // On vérifie le parcours complet : la carte de l'accueil mène à la bonne fiche, puis le meuble arrive dans le panier.
    test("accueil → meilleure vente → fiche produit → panier", async ({page}) => {
        await page.goto("/");
        await expect(page.getByRole("heading", {level: 1})).toBeVisible();

        const section = page.locator("section", {has: page.getByRole("heading", {name: "Nos meilleures ventes"})});
        const cards = section.locator(".card");
        await expect(cards).toHaveCount(4);

        const name = await cards.first().getByRole("heading", {level: 3}).innerText();
        await cards.first().getByRole("link").click();
        await expect(page).toHaveURL(/\/produits\/\d+$/);
        await expect(page.getByRole("heading", {level: 1})).toHaveText(name);

        await page.getByRole("button", {name: "Ajouter au panier"}).click();
        await expect(page.getByRole("status")).toContainText("Ajouté au panier");
        await expect(page.getByRole("link", {name: /^Panier, 1 article/})).toBeVisible();

        await page.goto("/panier");
        await expect(page.getByRole("heading", {name: "Votre panier", level: 1})).toBeVisible();
        await expect(page.getByText(name).first()).toBeVisible();
        //sans compte, on ne peut pas commander : le site propose de se connecter
        await expect(page.getByRole("button", {name: "Se connecter pour commander"})).toBeVisible();
    });

    // Les filtres sont dans l'URL : la même adresse redonne toujours le même résultat (on peut la partager).
    test("catalogue filtré par l'URL : univers Enfants → Lit bébé Mori", async ({page}) => {
        await page.goto("/catalogue?universe=KIDS");
        const cards = page.locator(".card");
        await expect(cards).toHaveCount(1);
        await expect(cards.first()).toContainText("Lit bébé Mori");
    });

    // La page pièce suit la maquette Figma : ouverture (texte + arche), « Voir aussi », meubles, « Idées d'ambiance ».
    test("page pièce Salon : intro, autres pièces, meubles et idées d'ambiance", async ({page}) => {
        await page.goto("/pieces/2");
        await expect(page.getByRole("heading", {name: "Salon", level: 1})).toBeVisible();
        await expect(page.getByText("La pièce où l’on se pose.")).toBeVisible();
        await expect(page.getByRole("link", {name: "Entrée", exact: true})).toBeVisible();
        await expect(page.getByRole("heading", {name: "Nos pièces pour cet espace"})).toBeVisible();
        await expect(page.locator("#meubles .card")).toHaveCount(7);
        await expect(page.getByRole("heading", {name: "Composer votre salon"})).toBeVisible();
        //le lien « 7 pièces à découvrir ↓ » descend jusqu'aux meubles
        await page.getByRole("link", {name: /pièces à découvrir/}).click();
        await expect(page).toHaveURL(/#meubles$/);
    });

    // Deux protections différentes : le front renvoie vers la connexion (confort),
    // et l'API refuse vraiment (401), même si on l'appelle directement sans passer par le site.
    test("pages protégées : /admin renvoie vers la connexion, l'API répond 401", async ({page, request}) => {
        await page.goto("/admin");
        await expect(page).toHaveURL(/\/connexion$/);
        await expect(page.getByRole("heading", {name: "Connexion", level: 1})).toBeVisible();

        const stats = await request.get("/api/v1/admin/stats");
        expect(stats.status()).toBe(401);
        const myOrders = await request.get("/api/v1/orders/me");
        expect(myOrders.status()).toBe(401);
    });
});
