//test du composant PasswordInput : le bouton affiche et cache le mot de passe, sans perdre la saisie
import {afterEach, describe, expect, test} from "vitest";
import {cleanup, render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PasswordInput from "../components/PasswordInput";

afterEach(cleanup);

describe("PasswordInput", () => {
    test("caché au départ, visible après un clic, caché après un 2e clic", async () => {
        //Arrange
        const user = userEvent.setup();
        render(<label>Mot de passe<PasswordInput id="password" defaultValue="Essai-Visible1"/></label>);
        const field = screen.getByLabelText("Mot de passe");
        const button = screen.getByRole("button", {name: /afficher le mot de passe/i});
        expect(field).toHaveProperty("type", "password");
        expect(button.getAttribute("aria-pressed")).toBe("false");
        //Act
        await user.click(button);
        //Assert
        expect(field).toHaveProperty("type", "text");
        expect(field).toHaveProperty("value", "Essai-Visible1");
        expect(button.getAttribute("aria-pressed")).toBe("true");
        expect(button.textContent).toMatch(/masquer/i);
        await user.click(button);
        expect(field).toHaveProperty("type", "password");
    });

    test("le bouton est relié au champ (aria-controls) et ne valide pas le formulaire", () => {
        render(<PasswordInput id="pwd"/>);
        const button = screen.getByRole("button");
        expect(button.getAttribute("aria-controls")).toBe("pwd");
        expect(button.getAttribute("type")).toBe("button");
    });
});
