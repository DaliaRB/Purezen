/*
 * Les photos envoyées par l'administrateur depuis le formulaire « Ajouter un meuble ».
 * Un envoi de fichier est une faille classique, donc je ne fais confiance à rien de ce qui vient du navigateur :
 *  - le TYPE est lu dans les premiers octets du fichier (sa « signature »), pas dans son nom ni dans son en-tête ;
 *    un fichier texte renommé « photo.jpg » est refusé ;
 *  - le NOM est fabriqué par le serveur (lettres, chiffres, tirets + un code aléatoire) : pas de « ../ »,
 *    pas d'écrasement d'une photo existante ;
 *  - la TAILLE est limitée à 2 Mo (dans le middleware), et seul un admin peut envoyer (routes /admin).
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

export const detectImageType = (buffer) => {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
    return SIGNATURES.find((s) => s.test(buffer))?.ext || null;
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
    await writeFile(path.join(dir, fileName), file.buffer, {flag: "wx", mode: 0o644}); //wx : jamais d'écrasement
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
