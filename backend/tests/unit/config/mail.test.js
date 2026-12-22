/*
 * Tests des réglages d'e-mail. Un vrai service est toujours chiffré.
 * In English. SMTP settings, encryption is mandatory with a real provider.
 */
import {expect, test} from "@jest/globals";
import {securityOptions} from "../../../config/mail.js";

test("Mailpit en local, sans compte ni chiffrement", () => {
    expect(securityOptions({SMTP_PORT: "1025"})).toEqual({secure: false});
});
test("port 587, STARTTLS obligatoire", () => {
    expect(securityOptions({SMTP_PORT: "587", SMTP_USER: "u", SMTP_PASSWORD: "p"}))
        .toEqual({secure: false, requireTLS: true, auth: {user: "u", pass: "p"}});
});
test("port 465, chiffré dès le début", () => {
    expect(securityOptions({SMTP_PORT: "465", SMTP_USER: "u", SMTP_PASSWORD: "p"}))
        .toEqual({secure: true, requireTLS: false, auth: {user: "u", pass: "p"}});
});
