/* ===== À DIRE À L'ORAL =====
 * Test d'INTÉGRATION : Supertest appelle les VRAIES routes (route → middleware → controller → service).
 * Seuls la base, Stripe, MongoDB et bcrypt sont simulés : le test ne dépend pas de Docker.
 * On vérifie les codes HTTP (200, 400, 401, 403, 409, 500), le cookie httpOnly, et que le prix envoyé par le navigateur est ignoré.
 * ===== */
//test d'INTÉGRATION : Supertest appelle les vraies routes (route → middleware → controller → service)
// seule la base, Stripe et MongoDB sont remplacés par des mocks (comme le prof)
import {beforeEach, describe, expect, jest, test} from "@jest/globals";
import request from "supertest";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET = "secret_de_test";

const mockFindAllProducts = jest.fn();
const mockLockProduct = jest.fn();
const mockDecreaseStock = jest.fn();
jest.unstable_mockModule("../../models/productModel.js", () => ({
    findAllProducts: mockFindAllProducts,
    findProductById: jest.fn(),
    findProductsByCategory: jest.fn(),
    saveProduct: jest.fn(),
    updateProduct: jest.fn(),
    deleteProduct: jest.fn(),
    lockProduct: mockLockProduct,
    decreaseStock: mockDecreaseStock,
    increaseStock: jest.fn(),
}));

const mockFindUserById = jest.fn();
const mockFindUserByEmail = jest.fn();
const mockSaveUser = jest.fn();
jest.unstable_mockModule("../../models/userModel.js", () => ({
    findUserById: mockFindUserById,
    findUserByEmail: mockFindUserByEmail,
    saveUser: mockSaveUser,
    deleteUserById: jest.fn(),
    findAllUsers: jest.fn(),
    setUserActive: jest.fn(),
}));

const mockSaveOrder = jest.fn();
const mockSaveOrderItem = jest.fn();
jest.unstable_mockModule("../../models/orderModel.js", () => ({
    saveOrder: mockSaveOrder,
    saveOrderItem: mockSaveOrderItem,
    setOrderSession: jest.fn(),
    markOrderPaid: jest.fn(),
    lockPendingOrderBySession: jest.fn(),
    updateOrderStatus: jest.fn(),
    findOrderItems: jest.fn(),
    findOrdersByUser: jest.fn(),
    findOrderByIdForUser: jest.fn(),
    findAllOrders: jest.fn(),
}));

//la transaction appelle directement la fonction avec une fausse connexion
jest.unstable_mockModule("../../helper/transaction.js", () => ({
    withTransactional: (callback) => callback({}),
}));

const mockCreateCheckoutSession = jest.fn();
jest.unstable_mockModule("../../services/paymentService.js", () => ({
    createCheckoutSession: mockCreateCheckoutSession,
    readStripeEvent: jest.fn(),
}));

jest.unstable_mockModule("../../services/auditService.js", () => ({
    logEvent: jest.fn(),
    getAuditLogs: jest.fn(),
    AUDIT_TYPES: [],
}));

jest.unstable_mockModule("bcrypt", () => ({
    default: {hash: jest.fn(async () => "hash_bcrypt"), compare: jest.fn()},
}));

const {default: app} = await import("../../app.js");

//un cookie de connexion valide pour l'utilisateur n°1
const cookieFor = (id) => `token=${jwt.sign({id}, process.env.JWT_SECRET)}`;
const customer = {user_id: 1, first_name: "Léa", last_name: "Martin", email: "lea@exemple.fr", role: "CUSTOMER", is_active: 1};

describe("API PureZen", () => {

    beforeEach(() => jest.clearAllMocks());

    test("GET /api/v1/health → 200", async () => {
        const response = await request(app).get("/api/v1/health");
        expect(response.status).toBe(200);
        expect(response.body).toEqual({status: "ok"});
    });

    describe("Catalogue", () => {
        test("GET /products?universe=KIDS → 200 et le filtre arrive au model", async () => {
            mockFindAllProducts.mockResolvedValue([{product_id: 17, name: "Lit bébé Mori"}]);

            const response = await request(app).get("/api/v1/products?universe=KIDS");

            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(1);
            expect(mockFindAllProducts.mock.calls[0][0].universe).toBe("KIDS");
        });

        test("GET /products?universe=CUISINE → 400 avec un message clair", async () => {
            const response = await request(app).get("/api/v1/products?universe=CUISINE");
            expect(response.status).toBe(400);
            expect(response.body).toEqual({error: "Univers inconnu."});
        });

        test("erreur de la base → 500 avec un message neutre (pas de détail technique)", async () => {
            jest.spyOn(console, "error").mockImplementation(() => {});
            mockFindAllProducts.mockRejectedValue(new Error("connect ECONNREFUSED 127.0.0.1:3307"));

            const response = await request(app).get("/api/v1/products");

            expect(response.status).toBe(500);
            expect(response.body).toEqual({error: "Internal Server Error."});
            expect(JSON.stringify(response.body)).not.toContain("ECONNREFUSED");
        });
    });

    describe("Authentification", () => {
        test("POST /auth/register → 201 et cookie httpOnly, sans jeton dans le JSON", async () => {
            mockFindUserByEmail.mockResolvedValue(undefined);
            mockSaveUser.mockResolvedValue({user_id: 3, first_name: "Zoé", last_name: "Test", email: "zoe@exemple.fr", role: "CUSTOMER"});

            const response = await request(app).post("/api/v1/auth/register").send({
                last_name: "Test", first_name: "Zoé", email: "zoe@exemple.fr",
                password: "Tes7!motdepasse-long", rgpd_consent: true,
            });

            expect(response.status).toBe(201);
            expect(response.headers["set-cookie"][0]).toMatch(/token=.+HttpOnly; SameSite=Strict/);
            expect(response.body).not.toHaveProperty("token");
        });

        test("GET /auth/me sans cookie → 401", async () => {
            const response = await request(app).get("/api/v1/auth/me");
            expect(response.status).toBe(401);
        });

        test("GET /auth/me avec un cookie valide → 200 et l'utilisateur", async () => {
            mockFindUserById.mockResolvedValue(customer);
            const response = await request(app).get("/api/v1/auth/me").set("Cookie", cookieFor(1));
            expect(response.status).toBe(200);
            expect(response.body.user).toMatchObject({id: 1, role: "CUSTOMER"});
        });
    });

    describe("Droits", () => {
        test("route admin sans cookie → 401", async () => {
            const response = await request(app).get("/api/v1/admin/orders");
            expect(response.status).toBe(401);
        });

        test("route admin avec un compte client → 403", async () => {
            mockFindUserById.mockResolvedValue(customer);
            const response = await request(app).get("/api/v1/admin/orders").set("Cookie", cookieFor(1));
            expect(response.status).toBe(403);
        });
    });

    describe("Commande", () => {
        test("le total est calculé avec le prix de la base, pas avec le prix envoyé", async () => {
            //Arrange
            mockFindUserById.mockResolvedValue(customer);
            mockLockProduct.mockResolvedValue({product_id: 1, name: "Chaise Hinoki", price: "289.00", stock: 5});
            mockSaveOrder.mockResolvedValue(42);
            mockCreateCheckoutSession.mockResolvedValue({id: "cs_test_1", url: "https://checkout.stripe.com/test"});
            //Act
            const response = await request(app)
                .post("/api/v1/orders")
                .set("Cookie", cookieFor(1))
                .send({items: [{product_id: 1, quantity: 2, price: 1}], shipping_address: "1 rue Test", total: 1});
            //Assert
            expect(response.status).toBe(201);
            expect(response.body.total).toBe(578);
            expect(mockSaveOrder.mock.calls[0][1]).toMatchObject({total: 578, userId: 1});
            expect(mockDecreaseStock).toHaveBeenCalledWith({}, 1, 2);
        });

        test("stock insuffisant → 409 et Stripe n'est pas appelé", async () => {
            mockFindUserById.mockResolvedValue(customer);
            mockLockProduct.mockResolvedValue({product_id: 6, name: "Tabouret Isu", price: "149.00", stock: 0});

            const response = await request(app)
                .post("/api/v1/orders")
                .set("Cookie", cookieFor(1))
                .send({items: [{product_id: 6, quantity: 1}], shipping_address: "1 rue Test"});

            expect(response.status).toBe(409);
            expect(mockCreateCheckoutSession).not.toHaveBeenCalled();
        });
    });
});
