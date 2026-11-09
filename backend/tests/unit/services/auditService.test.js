/* ===== À DIRE À L'ORAL =====
 * Rôle : tests unitaires du journal d'audit (composant NoSQL, compétence CP6).
 * Le model MongoDB est remplacé par un mock : le test ne touche pas à la vraie base.
 * On vérifie : un événement est bien écrit sans mot de passe, le site continue si MongoDB est arrêté (style défensif),
 *  limit et type sont contrôlés (400), et MongoDB arrêté pendant la lecture → 503.
 * ===== */
import {beforeEach, describe, expect, jest, test} from "@jest/globals";

//le model MongoDB est remplacé par des fonctions espionnes
const mockInsertAuditLog = jest.fn();
const mockFindLastAuditLogs = jest.fn();

jest.unstable_mockModule("../../../models/auditModel.js", () => ({
    insertAuditLog: mockInsertAuditLog,
    findLastAuditLogs: mockFindLastAuditLogs,
}));

const {logEvent, getAuditLogs} = await import("../../../services/auditService.js");

describe("auditService.logEvent", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("écrit un document avec le type, l'email, l'IP, les détails et la date", async () => {
        mockInsertAuditLog.mockResolvedValue(undefined);

        await logEvent("LOGIN_SUCCESS", {email: "lea@purezen.test", ip: "::1"});

        const log = mockInsertAuditLog.mock.calls[0][0];
        expect(log).toMatchObject({type: "LOGIN_SUCCESS", email: "lea@purezen.test", ip: "::1", details: {}});
        expect(log.created_at).toBeInstanceOf(Date);
        expect(log).not.toHaveProperty("password"); //jamais de mot de passe dans le journal
    });

    test("MongoDB arrêté : pas d'erreur, le site continue (style défensif)", async () => {
        mockInsertAuditLog.mockRejectedValue(new Error("connect ECONNREFUSED"));
        const spy = jest.spyOn(console, "error").mockImplementation(() => {});

        await expect(logEvent("LOGIN_FAILED", {email: "x@purezen.test"})).resolves.toBeUndefined();
        expect(spy).toHaveBeenCalled(); //l'erreur est notée dans le terminal

        spy.mockRestore();
    });
});

describe("auditService.getAuditLogs", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockFindLastAuditLogs.mockResolvedValue([]);
    });

    test("sans paramètre : les 50 derniers événements, tous types", async () => {
        await getAuditLogs({});
        expect(mockFindLastAuditLogs).toHaveBeenCalledWith(50, null);
    });

    test("limit hors limites ou type inconnu → 400, MongoDB n'est pas appelé", async () => {
        await expect(getAuditLogs({limit: "500"})).rejects.toMatchObject({statusCode: 400});
        await expect(getAuditLogs({type: "{$ne: null}"})).rejects.toMatchObject({statusCode: 400});
        expect(mockFindLastAuditLogs).not.toHaveBeenCalled();
    });

    test("MongoDB arrêté pendant la lecture → 503 (service indisponible)", async () => {
        mockFindLastAuditLogs.mockRejectedValue(new Error("connect ECONNREFUSED"));
        const spy = jest.spyOn(console, "error").mockImplementation(() => {});

        await expect(getAuditLogs({})).rejects.toMatchObject({statusCode: 503});

        spy.mockRestore();
    });
});
