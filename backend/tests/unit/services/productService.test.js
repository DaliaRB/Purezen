/*
 * Test UNITAIRE du service : le model est remplacé par un MOCK (jest.unstable_mockModule) → pas besoin de base de données.
 * On vérifie le contrôle à l'entrée : valeurs nettoyées, injection refusée (400), base jamais appelée en cas d'erreur.
 * Le service est importé APRÈS le mock (await import), sinon il utiliserait le vrai model.
 */
//test UNITAIRE du service : la base est remplacée par un faux model (mock)
import {beforeEach, describe, expect, jest, test} from "@jest/globals";

const mockFindAllProducts = jest.fn();
const mockFindProductById = jest.fn();
const mockSaveProduct = jest.fn();
const mockCountProducts = jest.fn();
const mockFindBestSellers = jest.fn();

jest.unstable_mockModule("../../../models/productModel.js", () => ({
    findAllProducts: mockFindAllProducts,
    findProductById: mockFindProductById,
    saveProduct: mockSaveProduct,
    countProducts: mockCountProducts,
    findProductOptions: async () => ({materials: ["Chêne", "Plantes"], countries: ["France", "Japon"]}),
    updateProduct: jest.fn(),
    deleteProduct: jest.fn(),
    findBestSellers: mockFindBestSellers,
}));

//on importe le service APRÈS avoir remplacé le model
const {getProducts, getProductById, createProduct, getProductsPage, getBestSellers} = await import("../../../services/productService.js");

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

describe("productService.createProduct : adresse de l'image", () => {
    const valid = {
        name: "Tabouret test", description: "Meuble de test", price: 99, stock: 2, material: "Chêne",
        country_of_origin: "France", image_alt: "Tabouret", pet_safe: false, category_id: 2,
    };

    beforeEach(() => {
        jest.clearAllMocks();
        mockSaveProduct.mockResolvedValue(30);
    });

    test("fichier du dossier des photos → accepté", async () => {
        mockFindProductById.mockResolvedValue({product_id: 30});
        await createProduct({...valid, image_url: "/images/products/chaise-hinoki.jpg"});
        expect(mockSaveProduct).toHaveBeenCalled();
    });

    test.each([
        ["adresse externe", "https://site-pirate.fr/image.jpg"],
        ["remontée de dossier", "/images/products/../../index.html"],
        ["faute de frappe (espace, majuscule)", "/images/products/Chaise Hinoki.jpg"],
        ["mauvais format", "/images/products/chaise-hinoki.svg"],
        ["dossier seul", "/images/products/"],
    ])("%s → 400, rien n'est enregistré", async (_cas, imageUrl) => {
        await expect(createProduct({...valid, image_url: imageUrl})).rejects.toMatchObject({statusCode: 400});
        expect(mockSaveProduct).not.toHaveBeenCalled();
    });
});

describe("productService.createProduct : matériau et pays protégés contre l'erreur humaine", () => {
    const valid = {
        name: "Tabouret test", description: "Meuble de test", price: 99, stock: 2, material: "Chêne",
        country_of_origin: "France", image_url: "/images/products/chaise-hinoki.jpg", image_alt: "Tabouret", pet_safe: false, category_id: 2,
    };

    beforeEach(() => {
        jest.clearAllMocks();
        mockSaveProduct.mockResolvedValue(31);
    });

    test("« chene » et « FRANCE » → rapprochés de « Chêne » et « France » déjà en base (pas de doublon)", async () => {
        await createProduct({...valid, material: "  chene ", country_of_origin: "FRANCE"});
        expect(mockSaveProduct).toHaveBeenCalledWith(expect.objectContaining({material: "Chêne", country_of_origin: "France"}));
    });

    test("nouvelle valeur « bambou » / « italie » → acceptée avec une majuscule", async () => {
        await createProduct({...valid, material: "bambou", country_of_origin: "italie"});
        expect(mockSaveProduct).toHaveBeenCalledWith(expect.objectContaining({material: "Bambou", country_of_origin: "Italie"}));
    });

    test.each([
        ["code dans le matériau", {material: "<script>"}],
        ["chiffres dans le pays", {country_of_origin: "1234"}],
        ["meuble « sans danger pour les animaux » qui n'est pas une plante", {pet_safe: true}],
    ])("%s → 400, rien n'est enregistré", async (_cas, change) => {
        await expect(createProduct({...valid, ...change})).rejects.toMatchObject({statusCode: 400});
        expect(mockSaveProduct).not.toHaveBeenCalled();
    });

    test("plante « sans danger pour les animaux » → acceptée", async () => {
        await createProduct({...valid, material: "plantes", pet_safe: true});
        expect(mockSaveProduct).toHaveBeenCalledWith(expect.objectContaining({material: "Plantes", pet_safe: true}));
    });
});

describe("productService.getProductsPage : pagination", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockFindAllProducts.mockResolvedValue([]);
        mockCountProducts.mockResolvedValue(24);
    });

    test("?page=2 → 12 meubles à partir du 13e, et le total", async () => {
        const result = await getProductsPage({page: "2"});
        expect(mockFindAllProducts).toHaveBeenCalledWith(expect.any(Object), "name", {limit: 12, offset: 12});
        expect(result).toMatchObject({total: 24, page: 2, limit: 12});
    });

    test.each([["0"], ["-1"], ["abc"], ["2.5"], ["5000"]])("?page=%s → 400, la base n'est pas appelée", async (page) => {
        await expect(getProductsPage({page})).rejects.toMatchObject({statusCode: 400});
        expect(mockFindAllProducts).not.toHaveBeenCalled();
    });

    test("?limit=100 → 400 (48 au maximum)", async () => {
        await expect(getProductsPage({page: "1", limit: "100"})).rejects.toMatchObject({statusCode: 400});
    });
});

describe("productService.getBestSellers", () => {
    test("demande toujours 4 meubles au model (le nombre ne vient jamais de l'URL)", async () => {
        mockFindBestSellers.mockResolvedValue([{product_id: 2, name: "Chaise Hinoki", sold: 4}]);
        const result = await getBestSellers();
        expect(mockFindBestSellers).toHaveBeenCalledWith(4);
        expect(result[0].name).toBe("Chaise Hinoki");
    });
});
