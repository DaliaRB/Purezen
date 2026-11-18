/*
 * Les photos envoyées par l'administrateur depuis le formulaire « Ajouter un meuble ».
 * Un envoi de fichier est une faille classique, donc je ne fais confiance à rien de ce qui vient du navigateur :
 *  - le TYPE est lu dans les premiers octets du fichier (sa « signature »), pas dans son nom ni dans son en-tête ;
 *    un fichier texte renommé « photo.jpg » est refusé ;
 *  - le NOM est fabriqué par le serveur (lettres, chiffres, tirets + un code aléatoire) : pas de « ../ »,
 *    pas d'écrasement d'une photo existante ;
 *  - la TAILLE est limitée à 2 Mo (dans le middleware), et seul un admin peut envoyer (routes /admin) ;
 *  - les MÉTADONNÉES sont retirées avant l'enregistrement : une photo de téléphone peut contenir le lieu (GPS),
 *    la date et l'appareil. Je parcours les blocs du fichier et je supprime ceux qui les contiennent.
 * Les photos sont rangées dans UPLOAD_DIR (un volume Docker partagé avec Nginx, qui les sert aux visiteurs).
 *
 * In English: Validates (magic bytes), names and stores admin-uploaded product photos.
 */
import {randomBytes} from "node:crypto";
import {mkdir, readdir, writeFile} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {errorBuilder} from "../helper/errorBuilder.js";

//adresse publique des photos envoyées (Nginx en Docker, Vite en développement)
export const UPLOAD_URL = "/images/uploads/";

//dossier où l'API écrit : variable UPLOAD_DIR (Docker), sinon le dossier public du site React (développement)
const uploadDir = () =>
    process.env.UPLOAD_DIR || fileURLToPath(new URL("../../client/public/images/uploads", import.meta.url));

//les 3 formats acceptés et leur signature (premiers octets du fichier)
const SIGNATURES = [
    {ext: "jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff},
    {ext: "png", test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))},
    {ext: "webp", test: (b) => b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP"},
];

// Regarde les premiers octets du fichier (sa « signature ») pour savoir si c'est vraiment un JPEG, un PNG
// ou un WebP. On ne fait pas confiance au nom ni au type annoncé par le navigateur : ils se truquent.
export const detectImageType = (buffer) => {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
    return SIGNATURES.find((s) => s.test(buffer))?.ext || null;
};

// ===========RETIRER LES MÉTADONNÉES=============

//JPEG : une suite de segments « FF xx + longueur ». On retire APP1 (EXIF, GPS, XMP), APP13 (IPTC) et les commentaires.
//On garde APP0 (JFIF) et APP2 (profil de couleurs). Après le segment SOS (FF DA), c'est l'image elle-même : on copie tout.
const JPEG_REMOVED = new Set([0xe1, 0xed, 0xfe]);
// Parcourt les segments d'un JPEG et garde tout sauf les métadonnées (voir le commentaire au-dessus).
const stripJpeg = (buf) => {
    const parts = [buf.subarray(0, 2)]; //FF D8 : début de l'image
    let i = 2;
    while (i + 4 <= buf.length && buf[i] === 0xff) {
        const marker = buf[i + 1];
        if (marker === 0xda) break; //début des données de l'image
        const length = buf.readUInt16BE(i + 2); //la longueur compte ses 2 octets, pas le marqueur
        if (length < 2) throw new RangeError("segment JPEG invalide");
        if (!JPEG_REMOVED.has(marker)) parts.push(buf.subarray(i, i + 2 + length));
        i += 2 + length;
    }
    parts.push(buf.subarray(i));
    return Buffer.concat(parts);
};

//PNG : signature (8 octets) puis des blocs « longueur, type, données, CRC ». On retire les textes, l'EXIF et la date.
const PNG_REMOVED = new Set(["tEXt", "zTXt", "iTXt", "eXIf", "tIME"]);
// Parcourt les blocs d'un PNG et retire ceux qui contiennent du texte, de l'EXIF ou une date.
const stripPng = (buf) => {
    const parts = [buf.subarray(0, 8)];
    let i = 8;
    while (i + 12 <= buf.length) {
        const length = buf.readUInt32BE(i);
        const type = buf.toString("ascii", i + 4, i + 8);
        const end = i + 12 + length;
        if (!PNG_REMOVED.has(type)) parts.push(buf.subarray(i, end));
        i = end;
    }
    return Buffer.concat(parts);
};

//WebP : « RIFF taille WEBP » puis des blocs « type, taille, données (longueur paire) ». On retire EXIF et XMP,
//on enlève leurs drapeaux dans l'en-tête VP8X, et on recalcule la taille totale du fichier.
const stripWebp = (buf) => {
    const parts = [];
    let i = 12;
    while (i + 8 <= buf.length) {
        const type = buf.toString("ascii", i, i + 4);
        const size = buf.readUInt32LE(i + 4);
        const end = i + 8 + size + (size % 2);
        if (type !== "EXIF" && type !== "XMP ") {
            const chunk = Buffer.from(buf.subarray(i, end));
            if (type === "VP8X") chunk[8] &= ~(0x08 | 0x04); //drapeaux EXIF (0x08) et XMP (0x04)
            parts.push(chunk);
        }
        i = end;
    }
    const body = Buffer.concat(parts);
    const header = Buffer.from(buf.subarray(0, 12));
    header.writeUInt32LE(body.length + 4, 4); //taille = « WEBP » + les blocs
    return Buffer.concat([header, body]);
};

// Choisit le bon nettoyage selon le format détecté par detectImageType.
export const stripMetadata = (buffer, ext) => {
    if (ext === "jpg") return stripJpeg(buffer);
    if (ext === "png") return stripPng(buffer);
    if (ext === "webp") return stripWebp(buffer);
    return buffer;
};

//« Table Kaze (bambou).JPG » → « table-kaze-bambou » : sans accent, en minuscules, 40 caractères maximum
export const safeBaseName = (originalName = "") => {
    const base = path.parse(String(originalName)).name
        .normalize("NFD").replace(/[̀-ͯ]/g, "") //retire les accents
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40)
        .replace(/-+$/g, "");
    return base || "photo";
};

// Toute la chaîne de l'envoi d'une photo : type vérifié → nom fabriqué par le serveur → métadonnées retirées
// → écriture dans UPLOAD_DIR sans jamais écraser un fichier (flag « wx »). Renvoie l'adresse publique de la photo.
export const saveProductImage = async (file) => {
    if (!file) {
        throw errorBuilder("Choisissez une photo à envoyer.");
    }
    const ext = detectImageType(file.buffer);
    if (!ext) {
        throw errorBuilder("Ce fichier n'est pas une image JPEG, PNG ou WebP.");
    }
    //code aléatoire : deux photos du même nom ne s'écrasent jamais
    const fileName = `${safeBaseName(file.originalname)}-${randomBytes(3).toString("hex")}.${ext}`;
    const dir = uploadDir();
    await mkdir(dir, {recursive: true});
    let clean;
    try {
        clean = stripMetadata(file.buffer, ext); //sans GPS, date ni appareil
    } catch {
        throw errorBuilder("Image illisible : enregistrez-la à nouveau puis réessayez."); //fichier abîmé → 400, pas 500
    }
    await writeFile(path.join(dir, fileName), clean, {flag: "wx", mode: 0o644}); //wx : jamais d'écrasement
    return {file: fileName, image_url: UPLOAD_URL + fileName};
};

//les photos déjà envoyées, pour la liste déroulante du formulaire (dossier absent → liste vide)
export const listUploadedImages = async () => {
    try {
        const files = await readdir(uploadDir());
        return files
            .filter((f) => /^[a-z0-9]+(-[a-z0-9]+)*\.(jpg|png|webp)$/.test(f))
            .sort()
            .map((f) => ({file: f, image_url: UPLOAD_URL + f}));
    } catch (err) {
        if (err.code === "ENOENT") return [];
        throw err;
    }
};
