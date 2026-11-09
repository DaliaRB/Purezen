/* ===== À DIRE À L'ORAL =====
 * Test UNITAIRE du service : le model est remplacé par un MOCK (jest.unstable_mockModule) → pas besoin de base de données.
 * On vérifie le contrôle à l'entrée : valeurs nettoyées, injection refusée (400), base jamais appelée en cas d'erreur.
 * Le service est importé APRÈS le mock (await import), sinon il utiliserait le vrai model.
 * ===== */
//test UNITAIRE du service : la base est remplacée par un faux model (mock)
import {beforeEach, describe, expect, jest, test} from "@jest/globals";

const mockFindAllProducts = jest.fn();
const mockFindProductById = jest.fn();

jest.unstable_mockModule("../../../models/productModel.js", () => ({
    findAllProducts: mockFindAllProducts,
    findProductById: mockFindProductById,
    saveProduct: jest.fn(),
    updateProduct: jest.fn(),
    deleteProduct: jest.fn(),
}));

//on importe le service APRÈS avoir remplacé le model
const {getProducts, getProductById} = await import("../../../services/productService.js");

describe("productService.getProducts", () => {

    beforeEach(() => {
        jest.clearAllMocks();
        mockFindAllProducts.mockResolvedValue([]);
    });

    test("sans filtre : tous les filtres à null et tri par nom", async () => {
        await getProducts({});

        expect(mockFindAllProducts).toHaveBeenCalledWith(
            {universe: null, material: null, country: null, petSafe: null, search: null},
            "name"
        );
    });

    test("nettoie les valeurs : « kids » → KIDS, pet_safe=true → 1, recherche entourée de %", async () => {
        await getProducts({universe: " kids ", pet_safe: "true", search: "table", sort: "price_asc"});

        expect(mockFindAllProducts).toHaveBeenCalledWith(
            {universe: "KIDS", material: null, country: null, petSafe: 1, search: "%table%"},
            "price_asc"
        );
    });

    test("univers inconnu ou injection SQL → erreur 400, la base n'est pas appelée", async () => {
        await expect(getProducts({universe: "' OR 1=1 --"}))
            .rejects.toMatchObject({statusCode: 400, message: "Univers inconnu."});
        expect(mockFindAllProducts).not.toHaveBeenCalled();
    });

    test("tri inconnu → erreur 400 (liste blanche)", async () => {
        await expect(getProducts({sort: "price; DROP TABLE products"}))
            .rejects.toMatchObject({statusCode: 400, message: "Tri inconnu."});
    });

    test("valeur envoyée deux fois dans l'URL (tableau) → 400", async () => {
        await expect(getProducts({material: ["Chêne", "Frêne"]}))
            .rejects.toMatchObject({statusCode: 400});
    });
});

describe("productService.getProductById", () => {

    test("id qui n'est pas un nombre → 400", async () => {
        await expect(getProductById("abc")).rejects.toMatchObject({statusCode: 400});
    });

    test("meuble inexistant → 404", async () => {
        mockFindProductById.mockResolvedValue(undefined);
        await expect(getProductById("999")).rejects.toMatchObject({statusCode: 404});
    });
});
