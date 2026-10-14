//start the server
import app from "./app.js";
import express from "express";
const PORT = process.env.PORT || 8800;
const app = express();
app.listen(PORT,()=>{
    console.log(`Server is running on port : ${PORT} `);
});

