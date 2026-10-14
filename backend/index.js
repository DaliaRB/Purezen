//start the server

import app from "./app.js";
const PORT = process.env.PORT || 8800; ////port du .env, sinon 8800
app.listen(PORT,()=>{
    console.log(`Server is running on port : ${PORT} `);
});

