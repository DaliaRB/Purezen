/*
 * Test de bout en bout du COMPTE CLIENT : inscription, e-mail reçu dans Mailpit, confirmation de l'adresse.
 * C'est le parcours qui traverse le plus de pièces : React → Nginx → API Express → MySQL → nodemailer → Mailpit,
 * puis le lien de l'e-mail → React → API.
 * Chaque essai crée un compte neuf (adresse unique avec la date) : le test ne dépend pas des essais précédents.
 * Le mot de passe est fabriqué au hasard pendant le test : ce n'est le mot de passe d'aucun vrai compte.
 *
 * In English: End-to-end test of sign-up and e-mail confirmation through Mailpit.
 */
import {randomBytes} from "node:crypto";
import {expect, test} from "@playwright/test";

const MAILPIT = process.env.MAILPIT_URL || "http://localhost:8025";

// Attend l'e-mail envoyé à cette adresse dans Mailpit (il peut arriver une seconde après la réponse de l'API),
// puis renvoie le lien de confirmation trouvé dans le texte de l'e-mail.
const confirmationLink = async (request, email) => {
    for (let i = 0; i < 20; i++) {
        const search = await request.get(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`);
        const {messages} = await search.json();
        if (messages.length > 0) {
            const message = await (await request.get(`${MAILPIT}/api/v1/message/${messages[0].ID}`)).json();
            const link = message.Text.match(/https?:\/\/\S+\/confirmer-email\?token=[a-f0-9]{64}/);
            if (link) return link[0];
        }
        await new Promise((resolve) => setTimeout(resolve, 500));
    }
    throw new Error(`Aucun e-mail de confirmation pour ${email} dans Mailpit`);
};

test("inscription → commande bloquée → e-mail dans Mailpit → adresse confirmée → commande possible", async ({page, request}, testInfo) => {
    const email = `e2e.${testInfo.project.name === "ordinateur" ? "pc" : "tel"}.${Date.now()}@purezen.test`;
    //12 caractères minimum, avec majuscule, minuscule, chiffre et caractère spécial (règle CNIL du site)
    const password = `Aa1!${randomBytes(9).toString("hex")}`;

    // 1. Un meuble dans le panier (avant de créer le compte, comme un vrai client)
    await page.goto("/catalogue?universe=KIDS");
    await page.locator(".card").first().getByRole("link").click();
    await page.getByRole("button", {name: "Ajouter au panier"}).click();

    // 2. Inscription : le site vérifie chaque champ, l'API revérifie et envoie l'e-mail
    await page.goto("/inscription");
    await page.getByLabel("Nom", {exact: true}).fill("Testeur");
    await page.getByLabel("Prénom").fill("Playwright");
    await page.getByLabel("E-mail").fill(email);
    await page.getByLabel(/^Mot de passe/).fill(password);
    await page.getByLabel("J’accepte la politique de confidentialité").check();
    await page.getByRole("button", {name: "Créer mon compte"}).click();

    // 3. Adresse pas encore confirmée : bandeau, et bouton de commande désactivé
    await expect(page.getByText("Confirmez votre adresse e-mail pour pouvoir commander.")).toBeVisible();
    await page.goto("/panier");
    await expect(page.getByRole("button", {name: "Passer commande et payer"})).toBeDisabled();

    // 4. L'e-mail est arrivé dans Mailpit : on ouvre le lien comme le ferait la personne
    await page.goto(await confirmationLink(request, email));
    await expect(page.getByRole("status")).toHaveText("Adresse e-mail confirmée. Vous pouvez commander.");

    // 5. Le bandeau a disparu et la commande devient possible
    await page.goto("/panier");
    await expect(page.getByText("Confirmez votre adresse e-mail pour pouvoir commander.")).toHaveCount(0);
    await expect(page.getByRole("button", {name: "Passer commande et payer"})).toBeEnabled();

    // 6. On supprime le compte de test (DELETE /users/me, le droit à l'effacement du RGPD) :
    //    la base reste propre, le tableau de bord de l'admin ne compte pas les comptes des tests.
    const removed = await page.request.delete("/api/v1/users/me");
    expect(removed.status()).toBe(200);
});
