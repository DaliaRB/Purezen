/*
 * Aide pour les tests. Résout le petit calcul contre les robots, comme le fait le site.
 */
import {createHash} from "node:crypto";
import request from "supertest";

export const solveProof = async (app) => {
    const {body: {challenge, bits}} = await request(app).get("/api/v1/auth/proof");
    for (let answer = 0; ; answer++) {
        const hash = createHash("sha256").update(`${challenge}:${answer}`).digest();
        if (hash.readUInt32BE(0) >>> (32 - bits) === 0) return `${challenge}:${answer}`;
    }
};
