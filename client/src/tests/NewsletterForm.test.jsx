//test du formulaire de newsletter : sans la case cochée, rien n'est envoyé à l'API
import {afterEach, describe, expect, test, vi} from "vitest";
import {cleanup, render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {MemoryRouter} from "react-router-dom";

const post = vi.fn(async () => ({data: {message: "Merci !"}}));
vi.mock("../axios/axiosConfig", () => ({default: {post: (...args) => post(...args)}, errorMessage: () => "erreur"}));
const {default: NewsletterForm} = await import("../components/NewsletterForm");

afterEach(() => { cleanup(); post.mockClear(); });

describe("NewsletterForm", () => {
    test("case non cochée : message d'erreur, aucune requête", async () => {
        const user = userEvent.setup();
        render(<MemoryRouter><NewsletterForm/></MemoryRouter>);
        await user.type(screen.getByLabelText("Adresse e-mail pour la newsletter"), "lea@exemple.fr");
        await user.click(screen.getByRole("button", {name: "S’inscrire"}));
        expect(post).not.toHaveBeenCalled();
        expect(screen.getByRole("status").textContent).toMatch(/Cochez la case/);
    });

    test("case cochée : l'adresse et le consentement partent à l'API", async () => {
        const user = userEvent.setup();
        render(<MemoryRouter><NewsletterForm/></MemoryRouter>);
        await user.type(screen.getByLabelText("Adresse e-mail pour la newsletter"), "lea@exemple.fr");
        await user.click(screen.getByRole("checkbox"));
        await user.click(screen.getByRole("button", {name: "S’inscrire"}));
        expect(post).toHaveBeenCalledWith("/newsletter/subscribe", {email: "lea@exemple.fr", consent: true});
        expect(screen.getByRole("status").textContent).toBe("Merci !");
    });
});
