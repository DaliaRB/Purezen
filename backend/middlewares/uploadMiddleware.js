/*
 * Reçoit UNE photo envoyée par le formulaire admin (multipart/form-data, champ « image »).
 * multer la garde en mémoire (pas de fichier temporaire sur le disque) : le service vérifie ensuite
 * son contenu avant de l'écrire. Les erreurs de multer (fichier trop lourd, trop de fichiers…) deviennent
 * un 400 avec un message clair, au lieu d'une erreur 500.
 *
 * In English: Receives one image (2 MB max) in memory and turns multer errors into 400 responses.
 */
import multer from "multer";

const MAX_SIZE = 2 * 1024 * 1024; //2 Mo

const receiver = multer({
    storage: multer.memoryStorage(),
    limits: {fileSize: MAX_SIZE, files: 1, fields: 0},
}).single("image");

const MESSAGES = {
    LIMIT_FILE_SIZE: "Photo trop lourde : 2 Mo maximum.",
    LIMIT_FILE_COUNT: "Une seule photo à la fois.",
    LIMIT_UNEXPECTED_FILE: "Le fichier doit être envoyé dans le champ « image ».",
    LIMIT_FIELD_COUNT: "Envoyez seulement la photo.",
};

// Reçoit la photo envoyée en « multipart/form-data » (champ « image ») avec multer, en mémoire.
// Si multer refuse (trop lourd, trop de fichiers), on répond 400 avec un message clair au lieu d'une erreur 500.
export const receiveImage = (req, res, next) => {
    receiver(req, res, (err) => {
        if (!err) return next();
        if (err instanceof multer.MulterError) {
            return res.status(400).json({error: MESSAGES[err.code] || "Envoi de la photo refusé."});
        }
        console.error(err);
        return res.status(400).json({error: "Envoi de la photo refusé."});
    });
};
