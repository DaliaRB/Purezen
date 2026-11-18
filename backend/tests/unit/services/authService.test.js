/*
 * Test UNITAIRE de l'inscription et de la connexion, avec un faux model et un faux bcrypt.
 * On vérifie : le hash n'est jamais renvoyé, mot de passe faible → 400, email déjà pris → 400 avec message neutre, message neutre à la connexion.
 */
//test UNITAIRE du service d'authentification : faux model + faux bcrypt
import {beforeEach, describe, expect, jest, test} from "@jest/globals";

const mockFindUserByEmail = jest.fn();
const mockSaveUser = jest.fn();
const mockSetVerification = jest.fn();
const mockFindUserByVerification = jest.fn();
const mockMarkEmailVerified = jest.fn();

jest.unstable_mockModule("../../../models/userModel.js", () => ({
    findUserByEmail: mockFindUserByEmail,
    saveUser: mockSaveUser,
    setVerification: mockSetVerification,
    findUserByVerification: mockFindUserByVerification,
    markEmailVerified: mockMarkEmailVerified,
}));

//faux service d'e-mail : aucun e-mail n'est envoyé pendant les tests
const mockSendVerificationEmail = jest.fn();
jest.unstable_mockModule("../../../services/mailService.js", () => ({
    sendVerificationEmail: mockSendVerificationEmail,
}));

const mockHash = jest.fn();
const mockCompare = jest.fn();

jest.unstable_mockModule("bcrypt", () => ({
    default: {hash: mockHash, compare: mockCompare},
    hash: mockHash,
    compare: mockCompare,
}));

const {registerUser, loginUser, confirmEmail} = await import("../../../services/authService.js");
const {createHash} = await import("node:crypto");

const validBody = {
    last_name: "Martin",
    first_name: "Léa",
    email: "Lea@Exemple.fr",
    password: "Tes7!motdepasse-long",
    rgpd_consent: true,
};

describe("authService.registerUser", () => {

    beforeEach(() => {
        jest.clearAllMocks();
        process.env.JWT_SECRET = "secret_de_test";
    });

    test("inscription réussie : le mot de passe est haché et jamais renvoyé", async () => {
        //Arrange
        mockFindUserByEmail.mockResolvedValue(undefined);
        mockHash.mockResolvedValue("hash_bcrypt");
        mockSaveUser.mockResolvedValue({user_id: 7, last_name: "Martin", first_name: "Léa", email: "lea@exemple.fr", role: "CUSTOMER"});
        //Act
        const result = await registerUser(validBody);
        //Assert
        expect(mockSaveUser).toHaveBeenCalledWith({lastName: "Martin", firstName: "Léa", email: "lea@exemple.fr", passwordHash: "hash_bcrypt"});
        expect(result.user).toEqual({id: 7, first_name: "Léa", last_name: "Martin", email: "lea@exemple.fr", role: "CUSTOMER", email_verified: false});
        expect(result.token).toEqual(expect.any(String));
        expect(JSON.stringify(result)).not.toContain("hash_bcrypt");
    });

    test("mot de passe trop faible → 400", async () => {
        await expect(registerUser({...validBody, password: "abc"})).rejects.toMatchObject({statusCode: 400});
        expect(mockSaveUser).not.toHaveBeenCalled();
    });

    test("sans consentement RGPD → 400", async () => {
        await expect(registerUser({...validBody, rgpd_consent: false})).rejects.toMatchObject({statusCode: 400});
    });

    test("email déjà utilisé → 400 avec un message neutre", async () => {
        mockFindUserByEmail.mockResolvedValue({user_id: 1});
        await expect(registerUser(validBody)).rejects.toMatchObject({
            statusCode: 400,
            message: expect.not.stringContaining("existe"), //on ne dit jamais que l'email a un compte
        });
    });
});

describe("authService.loginUser", () => {

    beforeEach(() => jest.clearAllMocks());

    test("email inconnu et mauvais mot de passe : même message (pas d'énumération de comptes)", async () => {
        mockFindUserByEmail.mockResolvedValueOnce(undefined);
        const unknown = loginUser({email: "x@y.fr", password: "faux"});
        await expect(unknown).rejects.toMatchObject({statusCode: 401, message: "Email ou mot de passe incorrect."});

        mockFindUserByEmail.mockResolvedValueOnce({user_id: 1, password_hash: "h", is_active: 1});
        mockCompare.mockResolvedValueOnce(false);
        const wrong = loginUser({email: "lea@exemple.fr", password: "faux"});
        await expect(wrong).rejects.toMatchObject({statusCode: 401, message: "Email ou mot de passe incorrect."});
    });

    test("compte désactivé → 403, mais seulement avec le bon mot de passe", async () => {
        mockFindUserByEmail.mockResolvedValue({user_id: 1, password_hash: "h", is_active: 0});
        mockCompare.mockResolvedValue(true);
        await expect(loginUser({email: "lea@exemple.fr", password: "bon"})).rejects.toMatchObject({statusCode: 403});
    });
});

describe("authService : confirmation de l'adresse e-mail", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockFindUserByEmail.mockResolvedValue(undefined);
        mockHash.mockResolvedValue("hash_bcrypt");
        mockSaveUser.mockResolvedValue({user_id: 7, last_name: "Martin", first_name: "Léa", email: "lea@exemple.fr", role: "CUSTOMER", email_verified: false});
    });

    test("inscription : on garde l'EMPREINTE du jeton, l'e-mail contient le jeton lui-même", async () => {
        const result = await registerUser(validBody);
        const [userId, tokenHash] = mockSetVerification.mock.calls[0];
        const {token} = mockSendVerificationEmail.mock.calls[0][0];
        expect(userId).toBe(7);
        expect(token).toMatch(/^[a-f0-9]{64}$/);
        expect(tokenHash).toBe(createHash("sha256").update(token).digest("hex"));
        expect(tokenHash).not.toBe(token);
        expect(result.user.email_verified).toBe(false);
    });

    test("serveur d'e-mails en panne : le compte est quand même créé", async () => {
        mockSendVerificationEmail.mockRejectedValue(new Error("ECONNREFUSED"));
        await expect(registerUser(validBody)).resolves.toHaveProperty("user.id", 7);
    });

    test("jeton mal formé → 400, la base n'est pas interrogée", async () => {
        await expect(confirmEmail("abc")).rejects.toMatchObject({statusCode: 400});
        expect(mockFindUserByVerification).not.toHaveBeenCalled();
    });

    test("jeton inconnu ou expiré → 400", async () => {
        mockFindUserByVerification.mockResolvedValue(undefined);
        await expect(confirmEmail("a".repeat(64))).rejects.toMatchObject({statusCode: 400});
        expect(mockMarkEmailVerified).not.toHaveBeenCalled();
    });

    test("bon jeton → l'adresse est confirmée (recherche par empreinte)", async () => {
        mockFindUserByVerification.mockResolvedValue({user_id: 7, email: "lea@exemple.fr"});
        await confirmEmail("b".repeat(64));
        expect(mockFindUserByVerification).toHaveBeenCalledWith(createHash("sha256").update("b".repeat(64)).digest("hex"));
        expect(mockMarkEmailVerified).toHaveBeenCalledWith(7);
    });
});
