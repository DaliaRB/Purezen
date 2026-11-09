/* ===== Rappel  =====
 * « as-tu le droit ? ». Toujours APRÈS authenticate.
 * authorizeRoles("ADMIN") renvoie un middleware : c'est une fonction qui fabrique une fonction.
 * 401 si req.user n'existe pas, 403 si le rôle n'est pas dans la liste.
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
