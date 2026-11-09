/* ===== À DIRE À L'ORAL =====
 * Rôle : démarre le serveur (app.listen) sur le port du .env, ou 8800.
 * Pourquoi séparé de app.js : les tests Supertest importent app sans ouvrir de port.
 * Question possible : « Pourquoi process.env.PORT || 8800 ? » → valeur par défaut si le .env n'a pas de port.
 * ===== */
//start the server

import app from "./app.js";
const PORT = process.env.PORT || 8800; ////port du .env, sinon 8800
app.listen(PORT,()=>{
    console.log(`Server is running on port : ${PORT} `);
});

