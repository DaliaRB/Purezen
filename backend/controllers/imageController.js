/*
 * Le controller des photos de meubles : envoyer une photo, et lister celles déjà envoyées.
 * Routes /admin : seul un administrateur connecté peut les appeler. Chaque envoi est noté dans le journal d'audit.
 *
 * In English: HTTP layer for admin photo upload and listing.
 */
import {sendError} from "../helper/errorHandler.js";
import {listUploadedImages, saveProductImage} from "../services/imageService.js";
import {logEvent} from "../services/auditService.js";

// POST /api/v1/admin/images : l'admin envoie une photo depuis le formulaire « Ajouter un meuble ».
// Le middleware receiveImage a déjà reçu le fichier (req.file) ; le service le vérifie, le nettoie et l'enregistre.
// Réponse 201 avec l'adresse de la photo, que le formulaire sélectionne aussitôt.
export const uploadImage = async (req, res) => {
    try {
        const image = await saveProductImage(req.file);
        await logEvent("IMAGE_UPLOADED", {email: req.user.email, ip: req.ip, details: {file: image.file}});
        return res.status(201).json(image);
    } catch (err) {
        return sendError(res, err);
    }
};

// GET /api/v1/admin/images : la liste des photos déjà envoyées, pour la liste déroulante du formulaire.
export const uploadedImages = async (req, res) => {
    try {
        const images = await listUploadedImages();
        return res.json(images);
    } catch (err) {
        return sendError(res, err);
    }
};
