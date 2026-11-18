/*
 * Test UNITAIRE de la newsletter : faux model et faux e-mails. On vérifie le double consentement
 * (empreinte du jeton en base, jeton dans l'e-mail), l'envoi aux seuls abonnés confirmés,
 * et le lien de désinscription propre à chaque abonné.
 */
import {beforeEach, describe, expect, jest, test} from "@jest/globals";
import {createHash} from "node:crypto";

const mockInsert = jest.fn();
const mockFindConfirmed = jest.fn();
const mockSetUnsubscribe = jest.fn();
const mockConfirm = jest.fn();
jest.unstable_mockModule("../../../models/newsletterModel.js", () => ({
    findSubscriberByEmail: jest.fn(async () => undefined),
    insertSubscriber: mockInsert,
    renewConfirmation: jest.fn(),
    confirmSubscriber: mockConfirm,
    deleteSubscriber: jest.fn(),
    countSubscribers: jest.fn(async () => [{status: "CONFIRMED", count: 2}, {status: "PENDING", count: 1}]),
    findConfirmedSubscribers: mockFindConfirmed,
    setUnsubscribeToken: mockSetUnsubscribe,
}));
const mockSendConfirmation = jest.fn();
const mockSendIssue = jest.fn();
jest.unstable_mockModule("../../../services/mailService.js", () => ({
    sendNewsletterConfirmation: mockSendConfirmation,
    sendNewsletterIssue: mockSendIssue,
    sendVerificationEmail: jest.fn(),
}));

const {subscribe, confirm, sendNewsletter, getNewsletterStats} = await import("../../../services/newsletterService.js");
const sha = (t) => createHash("sha256").update(t).digest("hex");

describe("newsletterService", () => {
    beforeEach(() => jest.clearAllMocks());

    test("inscription : l'empreinte du jeton en base, le jeton dans l'e-mail", async () => {
        await subscribe({email: "Camille@Exemple.fr", consent: true});
        const [email, confirmHash] = mockInsert.mock.calls[0];
        const {token} = mockSendConfirmation.mock.calls[0][0];
        expect(email).toBe("camille@exemple.fr");
        expect(confirmHash).toBe(sha(token));
    });

    test("e-mail invalide → 400", async () => {
        await expect(subscribe({email: "pas-un-email", consent: true})).rejects.toMatchObject({statusCode: 400});
    });

    test("confirmation avec un lien expiré → 400", async () => {
        mockConfirm.mockResolvedValue(false);
        await expect(confirm("d".repeat(64))).rejects.toMatchObject({statusCode: 400});
    });

    test("envoi : seulement aux confirmés, chacun avec son propre lien de désinscription", async () => {
        mockFindConfirmed.mockResolvedValue([{subscriber_id: 1, email: "a@exemple.fr"}, {subscriber_id: 2, email: "b@exemple.fr"}]);
        const result = await sendNewsletter({subject: "Nouveautés", message: "Bonjour <b>tous</b>"});
        expect(result).toEqual({sent: 2, total: 2});
        const tokens = mockSendIssue.mock.calls.map((c) => c[0].unsubscribeToken);
        expect(tokens[0]).not.toBe(tokens[1]);
        expect(mockSetUnsubscribe.mock.calls[0][1]).toBe(sha(tokens[0]));
    });

    test("aucun abonné confirmé → 400", async () => {
        mockFindConfirmed.mockResolvedValue([]);
        await expect(sendNewsletter({subject: "x", message: "y"})).rejects.toMatchObject({statusCode: 400});
    });

    test("statistiques : confirmés et en attente", async () => {
        expect(await getNewsletterStats()).toEqual({confirmed: 2, pending: 1});
    });
});
