/*
 * Test d'INTÉGRATION : Supertest appelle les VRAIES routes (route → middleware → controller → service).
 * Seuls la base, Stripe, MongoDB et bcrypt sont simulés : le test ne dépend pas de Docker.
 * On vérifie les codes HTTP (200, 400, 401, 403, 409, 500), le cookie httpOnly, et que le prix envoyé par le navigateur est ignoré.
 */
//test d'INTÉGRATION : Supertest appelle les vraies routes (route → middleware → controller → service)
// seule la base, Stripe et MongoDB sont remplacés par des mocks
import {afterAll, beforeEach, describe, expect, jest, test} from "@jest/globals";
import request from "supertest";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET = "secret_de_test";
//les photos envoyées pendant les tests vont dans un dossier temporaire, effacé à la fin
import {mkdtempSync, readdirSync, rmSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
const uploadDir = mkdtempSync(path.join(tmpdir(), "purezen-uploads-"));
process.env.UPLOAD_DIR = uploadDir;

const mockFindAllProducts = jest.fn();
const mockCountProducts = jest.fn();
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
    findProductOptions: jest.fn(),
    countProducts: mockCountProducts,
}));

const mockFindUserById = jest.fn();
const mockFindUserByEmail = jest.fn();
const mockSaveUser = jest.fn();
const mockFindProfile = jest.fn();
const mockUpdateProfile = jest.fn();
jest.unstable_mockModule("../../models/userModel.js", () => ({
    findUserById: mockFindUserById,
    findUserByEmail: mockFindUserByEmail,
    saveUser: mockSaveUser,
    deleteUserById: jest.fn(),
    findAllUsers: jest.fn(),
    setUserActive: jest.fn(),
    findProfile: mockFindProfile,
    updateProfile: mockUpdateProfile,
    setVerification: jest.fn(),
    findUserByVerification: jest.fn(),
    markEmailVerified: jest.fn(),
}));

//faux service d'e-mail : aucun e-mail n'est envoyé pendant les tests
const mockSendNewsletterConfirmation = jest.fn();
jest.unstable_mockModule("../../services/mailService.js", () => ({
    sendVerificationEmail: jest.fn(),
    sendNewsletterConfirmation: mockSendNewsletterConfirmation,
    sendNewsletterIssue: jest.fn(),
}));

//faux model de la newsletter : pas de base pendant les tests
const mockFindSubscriberByEmail = jest.fn();
const mockInsertSubscriber = jest.fn();
jest.unstable_mockModule("../../models/newsletterModel.js", () => ({
    findSubscriberByEmail: mockFindSubscriberByEmail,
    insertSubscriber: mockInsertSubscriber,
    renewConfirmation: jest.fn(),
    confirmSubscriber: jest.fn(async () => false),
    deleteSubscriber: jest.fn(),
    countSubscribers: jest.fn(async () => []),
    findConfirmedSubscribers: jest.fn(async () => []),
    setUnsubscribeToken: jest.fn(),
}));

const mockSaveOrder = jest.fn();
const mockSaveOrderItem = jest.fn();
const mockFindAllOrders = jest.fn();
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
    findAllOrders: mockFindAllOrders,
    findOrderByIdForAdmin: jest.fn(),
}));

const mockFindRevenue = jest.fn();
const mockCountOrdersByStatus = jest.fn();
const mockFindLowStock = jest.fn();
jest.unstable_mockModule("../../models/statsModel.js", () => ({
    findRevenue: mockFindRevenue,
    countOrdersByStatus: mockCountOrdersByStatus,
    countCustomers: jest.fn(async () => 2),
    findLowStock: mockFindLowStock,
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
const customer = {user_id: 1, first_name: "Léa", last_name: "Martin", email: "lea@exemple.fr", role: "CUSTOMER", is_active: 1, email_verified: 1};
const admin = {user_id: 9, first_name: "PureZen", last_name: "Admin", email: "admin@exemple.fr", role: "ADMIN", is_active: 1};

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

        test("GET /products?page=2 → une page de meubles et le total dans X-Total-Count", async () => {
            mockFindAllProducts.mockResolvedValue([{product_id: 13, name: "Lampe Tōrō"}]);
            mockCountProducts.mockResolvedValue(24);
            const response = await request(app).get("/api/v1/products?page=2");
            expect(response.status).toBe(200);
            expect(response.headers["x-total-count"]).toBe("24");
            expect(Array.isArray(response.body)).toBe(true);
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

        test("adresse e-mail pas encore confirmée → 403, aucune commande n'est créée", async () => {
            mockFindUserById.mockResolvedValue({...customer, email_verified: 0});
            const response = await request(app)
                .post("/api/v1/orders")
                .set("Cookie", cookieFor(1))
                .send({items: [{product_id: 1, quantity: 1}], shipping_address: "1 rue Test"});
            expect(response.status).toBe(403);
            expect(response.body.error).toMatch(/Confirmez votre adresse/);
            expect(mockSaveOrder).not.toHaveBeenCalled();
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

    describe("Tableau de bord admin", () => {
        test("GET /admin/stats → 200 : chiffre d'affaires en nombre, tous les statuts présents, stock faible", async () => {
            //Arrange
            mockFindUserById.mockResolvedValue(admin);
            mockFindRevenue.mockResolvedValue({revenue: "1283.00", paid_orders: 2});
            mockCountOrdersByStatus.mockResolvedValue([{status: "PAID", count: 1}, {status: "SHIPPED", count: 1}]);
            mockFindLowStock.mockResolvedValue([{product_id: 6, name: "Tabouret Isu", stock: 0}]);
            //Act
            const response = await request(app).get("/api/v1/admin/stats").set("Cookie", cookieFor(9));
            //Assert
            expect(response.status).toBe(200);
            expect(response.body.revenue).toBe(1283);
            expect(response.body.orders_by_status).toMatchObject({PAID: 1, SHIPPED: 1, PENDING_PAYMENT: 0, CANCELLED: 0});
            expect(response.body.to_ship).toBe(1);
            expect(response.body.low_stock).toHaveLength(1);
            expect(mockFindLowStock).toHaveBeenCalledWith(3);
        });

        test("GET /admin/stats avec un compte client → 403", async () => {
            mockFindUserById.mockResolvedValue(customer);
            const response = await request(app).get("/api/v1/admin/stats").set("Cookie", cookieFor(1));
            expect(response.status).toBe(403);
            expect(mockFindRevenue).not.toHaveBeenCalled();
        });

        test("GET /admin/orders?status=PAID&search=PZ-2026 → filtres transmis au model (LIKE)", async () => {
            mockFindUserById.mockResolvedValue(admin);
            mockFindAllOrders.mockResolvedValue([]);
            const response = await request(app).get("/api/v1/admin/orders?status=PAID&search=PZ-2026").set("Cookie", cookieFor(9));
            expect(response.status).toBe(200);
            expect(mockFindAllOrders).toHaveBeenCalledWith("PAID", "%PZ-2026%");
        });

        test("GET /admin/orders?status=' OR 1=1 → 400 (liste blanche), la base n'est pas appelée", async () => {
            mockFindUserById.mockResolvedValue(admin);
            const response = await request(app).get("/api/v1/admin/orders?status=' OR 1=1").set("Cookie", cookieFor(9));
            expect(response.status).toBe(400);
            expect(mockFindAllOrders).not.toHaveBeenCalled();
        });
    });

    describe("Mon profil", () => {
        test("PATCH /users/me → 200 : l'id vient du cookie, l'e-mail et le rôle envoyés sont ignorés", async () => {
            //Arrange
            mockFindUserById.mockResolvedValue(customer);
            mockUpdateProfile.mockResolvedValue(true);
            mockFindProfile.mockResolvedValue({user_id: 1, first_name: "Léa", last_name: "Martin", email: "lea@exemple.fr"});
            //Act
            const response = await request(app)
                .patch("/api/v1/users/me")
                .set("Cookie", cookieFor(1))
                .send({first_name: " Léa ", last_name: "Martin", address: "12 rue des Oliviers, 83000 Toulon", phone: "06 00 00 00 00",
                    email: "pirate@exemple.fr", role: "ADMIN", user_id: 9});
            //Assert
            expect(response.status).toBe(200);
            expect(mockUpdateProfile).toHaveBeenCalledWith(1, {
                lastName: "Martin", firstName: "Léa", address: "12 rue des Oliviers, 83000 Toulon", phone: "06 00 00 00 00",
            });
        });

        test("PATCH /users/me avec un téléphone invalide → 400, rien n'est enregistré", async () => {
            mockFindUserById.mockResolvedValue(customer);
            const response = await request(app)
                .patch("/api/v1/users/me")
                .set("Cookie", cookieFor(1))
                .send({first_name: "Léa", last_name: "Martin", phone: "<script>"});
            expect(response.status).toBe(400);
            expect(mockUpdateProfile).not.toHaveBeenCalled();
        });

        test("GET /users/me sans cookie → 401", async () => {
            const response = await request(app).get("/api/v1/users/me");
            expect(response.status).toBe(401);
        });
    });

    describe("Envoi d'une photo (admin)", () => {
        afterAll(() => rmSync(uploadDir, {recursive: true, force: true}));

        //une vraie signature PNG (8 octets) suivie de quelques octets : assez pour être reconnue
        const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32)]);

        test("photo PNG → 201, nom fabriqué par le serveur, fichier écrit", async () => {
            mockFindUserById.mockResolvedValue(admin);
            const response = await request(app)
                .post("/api/v1/admin/images")
                .set("Cookie", cookieFor(9))
                .attach("image", png, "Table Kaze (bambou).PNG");
            expect(response.status).toBe(201);
            expect(response.body.image_url).toMatch(/^\/images\/uploads\/table-kaze-bambou-[0-9a-f]{6}\.png$/);
            expect(readdirSync(uploadDir)).toContain(response.body.file);
        });

        test("fichier texte renommé en .jpg → 400 (le contenu est vérifié, pas le nom)", async () => {
            mockFindUserById.mockResolvedValue(admin);
            const response = await request(app)
                .post("/api/v1/admin/images")
                .set("Cookie", cookieFor(9))
                .attach("image", Buffer.from("<script>alert('pirate')</script> pas une image"), "photo.jpg");
            expect(response.status).toBe(400);
            expect(response.body.error).toMatch(/n'est pas une image/);
        });

        test("photo de plus de 2 Mo → 400", async () => {
            mockFindUserById.mockResolvedValue(admin);
            const big = Buffer.concat([png, Buffer.alloc(2 * 1024 * 1024)]);
            const response = await request(app)
                .post("/api/v1/admin/images")
                .set("Cookie", cookieFor(9))
                .attach("image", big, "grande.png");
            expect(response.status).toBe(400);
            expect(response.body.error).toMatch(/2 Mo/);
        });

        test("nom de fichier piégé (../) → rangé quand même dans le dossier des photos", async () => {
            mockFindUserById.mockResolvedValue(admin);
            const response = await request(app)
                .post("/api/v1/admin/images")
                .set("Cookie", cookieFor(9))
                .attach("image", png, "../../index.png");
            expect(response.status).toBe(201);
            expect(response.body.image_url).toMatch(/^\/images\/uploads\/index-[0-9a-f]{6}\.png$/);
        });

        test("envoi par un client → 403, rien n'est écrit", async () => {
            mockFindUserById.mockResolvedValue(customer);
            const before = readdirSync(uploadDir).length;
            const response = await request(app)
                .post("/api/v1/admin/images")
                .set("Cookie", cookieFor(1))
                .attach("image", png, "client.png");
            expect(response.status).toBe(403);
            expect(readdirSync(uploadDir)).toHaveLength(before);
        });
    });

    describe("Newsletter", () => {
        test("inscription d'une nouvelle adresse → 202, message neutre, e-mail de confirmation envoyé", async () => {
            mockFindSubscriberByEmail.mockResolvedValue(undefined);
            const response = await request(app).post("/api/v1/newsletter/subscribe").send({email: "Nouveau@Exemple.fr", consent: true});
            expect(response.status).toBe(202);
            expect(response.body.message).toMatch(/Si cette adresse/);
            expect(mockInsertSubscriber.mock.calls[0][0]).toBe("nouveau@exemple.fr");
            expect(mockSendNewsletterConfirmation).toHaveBeenCalled();
        });

        test("adresse déjà confirmée → même message neutre, mais aucun e-mail (pas d'énumération)", async () => {
            mockFindSubscriberByEmail.mockResolvedValue({subscriber_id: 3, email: "lea@exemple.fr", status: "CONFIRMED"});
            const response = await request(app).post("/api/v1/newsletter/subscribe").send({email: "lea@exemple.fr", consent: true});
            expect(response.status).toBe(202);
            expect(response.body.message).toMatch(/Si cette adresse/);
            expect(mockSendNewsletterConfirmation).not.toHaveBeenCalled();
        });

        test("sans la case de consentement → 400, rien n'est enregistré", async () => {
            const response = await request(app).post("/api/v1/newsletter/subscribe").send({email: "a@exemple.fr"});
            expect(response.status).toBe(400);
            expect(mockInsertSubscriber).not.toHaveBeenCalled();
        });

        test("lien de confirmation inconnu → 400", async () => {
            const response = await request(app).post("/api/v1/newsletter/confirm").send({token: "c".repeat(64)});
            expect(response.status).toBe(400);
        });

        test("envoyer une newsletter avec un compte client → 403", async () => {
            mockFindUserById.mockResolvedValue(customer);
            const response = await request(app).post("/api/v1/admin/newsletter/send").set("Cookie", cookieFor(1)).send({subject: "x", message: "y"});
            expect(response.status).toBe(403);
        });
    });
});
