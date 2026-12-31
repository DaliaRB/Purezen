/*
 * Tests du petit calcul contre les robots.
 */
import {createHash} from "node:crypto";
import {describe, expect, test} from "vitest";
import {needsProof, solveProof} from "../axios/proof";

describe("La preuve contre les robots", () => {
    test("la réponse donne une empreinte qui commence par assez de zéros", async () => {
        const proof = await solveProof({challenge: "8.123.sel.signature", bits: 8});
        expect(proof).toMatch(/^8\.123\.sel\.signature:\d+$/);
        expect(createHash("sha256").update(proof).digest()[0]).toBe(0);
    });

    test("seuls les gestes sensibles la demandent", () => {
        expect(needsProof({method: "post", url: "/auth/login"})).toBe(true);
        expect(needsProof({method: "get", url: "/products"})).toBe(false);
        expect(needsProof({method: "post", url: "/auth/logout"})).toBe(false);
    });
});
