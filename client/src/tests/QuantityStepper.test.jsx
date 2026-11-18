//test du sélecteur « − 1 + » : la quantité reste entre 1 et le stock (10 au maximum)
import {afterEach, describe, expect, test, vi} from "vitest";
import {cleanup, render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import QuantityStepper from "../components/QuantityStepper";

afterEach(cleanup);

describe("QuantityStepper", () => {
    test("« + » ajoute 1 ; à 1, le bouton « − » est désactivé", async () => {
        //Arrange
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(<QuantityStepper id="q" value={1} max={6} onChange={onChange} label="Chaise Hinoki"/>);
        //Act
        await user.click(screen.getByRole("button", {name: "Augmenter la quantité de Chaise Hinoki"}));
        //Assert
        expect(onChange).toHaveBeenCalledWith(2);
        expect(screen.getByRole("button", {name: "Diminuer la quantité de Chaise Hinoki"})).toHaveProperty("disabled", true);
    });

    test("au stock maximum, « + » est désactivé (on ne demande jamais plus que le stock)", () => {
        render(<QuantityStepper id="q" value={2} max={2} onChange={() => {}} label="Lampe Tōrō"/>);
        expect(screen.getByRole("button", {name: "Augmenter la quantité de Lampe Tōrō"})).toHaveProperty("disabled", true);
        expect(screen.getByLabelText("Quantité de Lampe Tōrō")).toHaveProperty("value", "2");
    });
});
