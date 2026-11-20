/*
 * Le point de départ du serveur : il démarre l’API sur le port du .env.
 * Il est séparé de app.js pour que les tests puissent utiliser l’API sans ouvrir de port.
 *
 * In English: Starts the API server on the port given in .env (8800 by default).
 */

import app from "./app.js";
const PORT = process.env.PORT || 8800; ////port du .env, sinon 8800
app.listen(PORT,()=>{
    console.log(`Server is running on port : ${PORT} `);
});

