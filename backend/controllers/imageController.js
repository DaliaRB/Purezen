/*
 * Le controller des photos de meubles envoyées par l’administrateur.
 *
 * In English: HTTP layer for admin photo upload and listing.
 */
import {sendError} from "../helper/errorHandler.js";
import {listUploadedImages, saveProductImage} from "../services/imageService.js";
import {logEvent} from "../services/auditService.js";

// POST /admin/images : l’admin envoie une photo depuis le formulaire.
// Le service la vérifie, la nettoie et l’enregistre, puis on répond 201.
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
