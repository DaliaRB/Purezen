//test du suivi de commande : l'étape actuelle est annoncée, une commande annulée n'a pas d'étapes
import {afterEach, describe, expect, test} from "vitest";
import {cleanup, render, screen} from "@testing-library/react";
import OrderSteps from "../components/OrderSteps";

afterEach(cleanup);

describe("OrderSteps", () => {
    test("commande expédiée : 2 étapes faites, « Expédiée » est l'étape actuelle", () => {
        render(<OrderSteps status="SHIPPED"/>);
        const steps = screen.getAllByRole("listitem");
        expect(steps).toHaveLength(3);
        expect(steps[1].textContent).toBe("Expédiée");
        expect(steps[1].getAttribute("aria-current")).toBe("step");
        expect(steps[0].getAttribute("aria-current")).toBeNull();
        expect(steps.filter((s) => s.className.includes("--done"))).toHaveLength(2);
    });

    test("commande annulée : un simple texte, pas de liste d'étapes", () => {
        render(<OrderSteps status="CANCELLED"/>);
        expect(screen.queryByRole("list")).toBeNull();
        expect(screen.getByText("Annulée")).toBeTruthy();
    });
});
