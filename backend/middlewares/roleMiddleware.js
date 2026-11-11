/* ===== À DIRE À L’ORAL =====
 * Ce middleware répond à « as-tu le droit ? ». Il passe toujours après authenticate.
 * Je compare le rôle de la personne aux rôles autorisés : 401 si personne n’est connecté, 403 si le rôle ne suffit pas.
 *
 * In English: Answers “are you allowed?”: compares the user’s role with the allowed roles.
 * ===== */
export const  authorizeRoles = (...allowedRoles)=>{
    return (req, res, next) => {
        if(!req.user){
            return res.status(401).json({error: "Vous devez être connecté."});
        }
        if(!allowedRoles.includes(req.user.role)){
            return res.status(403).json({error: "Accès refusé."});
        }
        next();
    };
};
