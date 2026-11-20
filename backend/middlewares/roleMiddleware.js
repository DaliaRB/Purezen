/*
 * Ce middleware vérifie si la personne a le droit d’accéder à la route.
 * Il répond 401 si personne n’est connecté et 403 si le rôle ne suffit pas.
 *
 * In English. Answers “are you allowed?”. Compares the user’s role with the allowed roles.
 */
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
