//test de la pagination du catalogue : boutons, page actuelle, page demandée
import {afterEach, describe, expect, test, vi} from "vitest";
import {cleanup, render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Pagination from "../components/Pagination";

afterEach(cleanup);

describe("Pagination", () => {
    test("une seule page : rien n'est affiché", () => {
        const {container} = render(<Pagination page={1} pages={1} onChange={() => {}}/>);
        expect(container.innerHTML).toBe("");
    });

    test("page 1 sur 2 : « Précédent » désactivé, la page 1 est annoncée comme actuelle", () => {
        render(<Pagination page={1} pages={2} onChange={() => {}}/>);
        expect(screen.getByRole("navigation", {name: "Pagination"})).toBeTruthy();
        expect(screen.getByRole("button", {name: "Précédent"}).disabled).toBe(true);
        expect(screen.getByRole("button", {name: "Page 1"}).getAttribute("aria-current")).toBe("page");
    });

    test("clic sur « Suivant » puis sur « Page 2 » : la page demandée est envoyée", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(<Pagination page={1} pages={2} onChange={onChange}/>);
        await user.click(screen.getByRole("button", {name: "Suivant"}));
        await user.click(screen.getByRole("button", {name: "Page 2"}));
        expect(onChange.mock.calls).toEqual([[2], [2]]);
    });
});
