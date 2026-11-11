/* ===== À DIRE À L’ORAL =====
 * C’est le point de départ du serveur : il allume l’API sur le port du .env, ou sur 8800 par défaut.
 * Je l’ai séparé de app.js exprès : mes tests Supertest importent app sans ouvrir de vrai port.
 *
 * In English: Starts the API server on the port given in .env (8800 by default).
 * ===== */
//start the server

import app from "./app.js";
const PORT = process.env.PORT || 8800; ////port du .env, sinon 8800
app.listen(PORT,()=>{
    console.log(`Server is running on port : ${PORT} `);
});

