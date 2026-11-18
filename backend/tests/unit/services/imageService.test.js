/*
 * Test UNITAIRE du nettoyage des photos : on fabrique de petits fichiers à la main, avec des métadonnées,
 * et on vérifie qu'elles disparaissent sans abîmer le reste.
 */
import {describe, expect, test} from "@jest/globals";
import {detectImageType, safeBaseName, stripMetadata} from "../../../services/imageService.js";

const seg = (marker, text) => {
    const data = Buffer.from(text, "latin1");
    const head = Buffer.from([0xff, marker, 0, 0]);
    head.writeUInt16BE(data.length + 2, 2);
    return Buffer.concat([head, data]);
};
//un JPEG minimal : début, JFIF (APP0), EXIF avec un GPS (APP1), commentaire, puis les données de l'image (SOS)
const jpeg = Buffer.concat([
    Buffer.from([0xff, 0xd8]), seg(0xe0, "JFIF\0"), seg(0xe1, "Exif\0\0GPS 43.12N 5.93E"), seg(0xfe, "iPhone 15"),
    Buffer.from([0xff, 0xda, 0x00, 0x04, 0x01, 0x02, 0xaa, 0xbb, 0xff, 0xd9]),
]);

const chunk = (type, text) => {
    const data = Buffer.from(text, "latin1");
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    return Buffer.concat([len, Buffer.from(type, "ascii"), data, Buffer.alloc(4)]);
};
const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", "x".repeat(13)), chunk("tEXt", "Author\0Dalia"), chunk("eXIf", "GPS"), chunk("IDAT", "pixels"), chunk("IEND", "")]);

describe("imageService.stripMetadata", () => {
    test("JPEG : l'EXIF (GPS) et le commentaire disparaissent, JFIF et l'image restent", () => {
        const clean = stripMetadata(jpeg, "jpg");
        const text = clean.toString("latin1");
        expect(text).not.toContain("GPS");
        expect(text).not.toContain("iPhone");
        expect(text).toContain("JFIF");
        expect(clean.subarray(-4)).toEqual(Buffer.from([0xaa, 0xbb, 0xff, 0xd9]));
        expect(detectImageType(clean)).toBe("jpg");
    });

    test("PNG : les blocs de texte et d'EXIF disparaissent, l'image reste", () => {
        const text = stripMetadata(png, "png").toString("latin1");
        expect(text).not.toContain("Dalia");
        expect(text).not.toContain("eXIf");
        expect(text).toContain("IDAT");
        expect(text).toContain("IEND");
    });

    test("JPEG abîmé (longueur de segment impossible) → erreur, pas de boucle sans fin", () => {
        const broken = Buffer.from([0xff, 0xd8, 0xff, 0xe1, 0x00, 0x00, 0x00, 0x00, 0, 0, 0, 0]);
        expect(() => stripMetadata(broken, "jpg")).toThrow();
    });

    test("safeBaseName : accents, espaces et « ../ » neutralisés", () => {
        expect(safeBaseName("Table Kaze (bambou).JPG")).toBe("table-kaze-bambou");
        expect(safeBaseName("../../index.png")).toBe("index");
        expect(safeBaseName("")).toBe("photo");
    });
});
