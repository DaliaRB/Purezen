/*
 * Test unitaire du middleware des rôles, avec une fausse requête et une fausse réponse.
 * Chaque test suit trois étapes : préparer, agir, vérifier.
 */
import {jest, describe, test, expect} from "@jest/globals";
import {authorizeRoles} from "../../../middlewares/roleMiddleware.js";

//fausse réponse : status() et json() sont des fonctions espionnes (jest.fn)
const fakeRes = () => {
    const res = {};
    res.status = jest.fn(() => res);
    res.json = jest.fn(() => res);
    return res;
};

describe("authorizeRoles", () => {

    test("401 si personne n'est connecté", () => {
        //Arrange
        const req = {};
        const res = fakeRes();
        const next = jest.fn();
        //Act
        authorizeRoles("ADMIN")(req, res, next);
        //Assert
        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    test("403 si l'utilisateur n'a pas le bon rôle", () => {
        const req = {user: {role: "CUSTOMER"}};
        const res = fakeRes();
        const next = jest.fn();

        authorizeRoles("ADMIN")(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.json).toHaveBeenCalledWith({error: "Accès refusé."});
        expect(next).not.toHaveBeenCalled();
    });

    test("appelle next() si l'utilisateur est ADMIN", () => {
        const req = {user: {role: "ADMIN"}};
        const res = fakeRes();
        const next = jest.fn();

        authorizeRoles("ADMIN")(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(res.status).not.toHaveBeenCalled();
    });
});
