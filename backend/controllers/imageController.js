/*
 * Le controller des photos de meubles : envoyer une photo, et lister celles déjà envoyées.
 * Routes /admin : seul un administrateur connecté peut les appeler. Chaque envoi est noté dans le journal d'audit.
 *
 * In English: HTTP layer for admin photo upload and listing.
 */
import {sendError} from "../helper/errorHandler.js";
import {listUploadedImages, saveProductImage} from "../services/imageService.js";
import {logEvent} from "../services/auditService.js";

export const uploadImage = async (req, res) => {
    try {
        const image = await saveProductImage(req.file);
        await logEvent("IMAGE_UPLOADED", {email: req.user.email, ip: req.ip, details: {file: image.file}});
        return res.status(201).json(image);
    } catch (err) {
        return sendError(res, err);
    }
};

export const uploadedImages = async (req, res) => {
    try {
        const images = await listUploadedImages();
        return res.json(images);
    } catch (err) {
        return sendError(res, err);
    }
};
