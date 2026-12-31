/*
 * Tests d’intégration des protections contre les robots.
 * La base et le journal sont simulés, donc pas besoin de Docker.
 */
import {beforeEach, describe, expect, jest, test} from "@jest/globals";
import request from "supertest";

process.env.JWT_SECRET = "secret_de_test";

const mockFindUserByEmail = jest.fn();
const mockSaveUser = jest.fn();
jest.unstable_mockModule("../../models/userModel.js", () => ({
    findUserById: jest.fn(), findUserByEmail: mockFindUserByEmail, saveUser: mockSaveUser, deleteUserById: jest.fn(),
    findAllUsers: jest.fn(), setUserActive: jest.fn(), findProfile: jest.fn(), updateProfile: jest.fn(),
    setVerification: jest.fn(), findUserByVerification: jest.fn(), markEmailVerified: jest.fn(),
}));
jest.unstable_mockModule("../../services/mailService.js", () => ({sendVerificationEmail: jest.fn()}));
const mockLogEvent = jest.fn();
jest.unstable_mockModule("../../services/auditService.js", () => ({
    logEvent: mockLogEvent, getAuditLogs: jest.fn(), AUDIT_TYPES: [],
}));

const {default: app} = await import("../../app.js");
const {forgetFaults} = await import("../../middlewares/robotMiddleware.js");
const {checkName, checkText} = await import("../../helper/checkUtils.js");
const {solveProof} = await import("../proof.js");

const login = (proof) => request(app).post("/api/v1/auth/login").set("X-Proof", proof)
    .send({email: "lea@exemple.fr", password: "faux"});

describe("Protections contre les robots", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        forgetFaults();
    });

    test("connexion, inscription et e-mail refusés sans preuve", async () => {
        for (const url of ["login", "register", "resend-verification"]) {
            const response = await request(app).post(`/api/v1/auth/${url}`).send({});
            expect(response.status).toBe(403);
        }
        expect(mockFindUserByEmail).not.toHaveBeenCalled();
    });

    test("une preuve inventée, modifiée ou déjà utilisée est refusée", async () => {
        const proof = await solveProof(app);
        const easier = proof.replace(/^\d+/, "1");
        for (const wrong of ["faux", "4.9999999999999.sel.signature:1", easier, `${proof.split(":")[0]}:abc`]) {
            expect((await login(wrong)).status).toBe(403);
        }
        expect((await login(proof)).status).toBe(401); //preuve bonne, mot de passe faux
        expect((await login(proof)).status).toBe(403); //la même une 2e fois
    });

    test("une preuve trop vieille est refusée", async () => {
        const proof = await solveProof(app);
        const clock = jest.spyOn(Date, "now").mockReturnValue(Date.now() + 3 * 60 * 1000);
        const {status} = await login(proof);
        clock.mockRestore();
        expect(status).toBe(403);
    });

    test("le calcul devient plus long quand une adresse insiste", async () => {
        const ask = async () => (await request(app).get("/api/v1/auth/proof")).body.bits;
        const first = await ask();
        for (let i = 0; i < 16; i++) await ask();
        expect(await ask()).toBeGreaterThan(first);
    });

    test("champ invisible rempli → 400 et aucun compte créé", async () => {
        const response = await request(app).post("/api/v1/auth/register")
            .set("X-Proof", await solveProof(app)).send({website: "https://pub.exemple"});
        expect(response.status).toBe(400);
        expect(mockSaveUser).not.toHaveBeenCalled();
    });

    test("fichiers secrets → 404, puis adresse bloquée et notée une seule fois dans le journal", async () => {
        for (const url of ["/.env", "/.git/config", "/wp-login.php", "/api/v1/backup.sql", "/phpmyadmin"]) {
            expect((await request(app).get(url)).status).toBe(404);
        }
        for (let i = 0; i < 2; i++) {
            const response = await request(app).get("/api/v1/health");
            expect(response.status).toBe(429);
            expect(response.headers["retry-after"]).toBe("3600");
        }
        expect(mockLogEvent).toHaveBeenCalledTimes(1);
        expect(mockLogEvent.mock.calls[0][0]).toBe("BOT_BLOCKED");
    });

    test("même bloquée, l'adresse laisse passer les messages de Stripe", async () => {
        for (let i = 0; i < 5; i++) await request(app).get("/.env");
        const response = await request(app).post("/api/v1/webhooks/stripe").send("{}");
        expect(response.status).toBe(400); //signature absente, mais pas 429
    });

    test("un lien dans le prénom est refusé, un vrai nom passe", () => {
        for (const name of ["Gagnez sur www.pub.exemple", "https://pub", "promo.com"]) {
            expect(() => checkName(name, "Prénom", 60)).toThrow("Prénom invalide.");
        }
        for (const name of ["Anne-Sophie", "D'Angelo", "Zoé", "J. Paul", "Nguyễn"]) {
            expect(checkName(name, "Prénom", 60)).toBe(name);
        }
    });

    test("les caractères invisibles sont retirés, les retours à la ligne restent", () => {
        const hidden = [..."obeis"].map((c) => String.fromCodePoint(0xe0000 + c.charCodeAt(0))).join("");
        expect(checkText(`Lit${hidden}\u200b\u202e`, "Nom", 60)).toBe("Lit");
        expect(checkText("ligne 1\nligne 2", "Description", 60)).toBe("ligne 1\nligne 2");
        expect(() => checkText("\u200b\u200b", "Nom", 60)).toThrow("Nom obligatoire.");
    });
});
