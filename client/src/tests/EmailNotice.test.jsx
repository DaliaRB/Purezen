//test du bandeau « Confirmez votre adresse e-mail » : visible seulement tant que l'adresse n'est pas confirmée
import {afterEach, describe, expect, test, vi} from "vitest";
import {cleanup, render, screen} from "@testing-library/react";
import EmailNotice from "../components/EmailNotice";

//faux contexte : on choisit l'utilisateur connecté pour chaque test
let mockUser = null;
vi.mock("../context/AuthContext", () => ({useAuth: () => ({user: mockUser})}));

afterEach(cleanup);

describe("EmailNotice", () => {
    test("adresse pas encore confirmée : le bandeau et le bouton « Renvoyer l'e-mail »", () => {
        mockUser = {email: "lea@purezen.test", email_verified: false};
        render(<EmailNotice/>);
        expect(screen.getByText(/Confirmez votre adresse e-mail/)).toBeTruthy();
        expect(screen.getByText(/lea@purezen.test/)).toBeTruthy();
        expect(screen.getByRole("button", {name: "Renvoyer l’e-mail"})).toBeTruthy();
    });

    test("adresse confirmée, ou personne non connectée : rien n'est affiché", () => {
        mockUser = {email: "lea@purezen.test", email_verified: true};
        const {container} = render(<EmailNotice/>);
        expect(container.innerHTML).toBe("");
        cleanup();
        mockUser = null;
        expect(render(<EmailNotice/>).container.innerHTML).toBe("");
    });
});
