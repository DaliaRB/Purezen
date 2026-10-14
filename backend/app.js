//preparation des configurations api
import 'dotenv/config' //charge env
import express from 'express';
import cors from 'cors';
import helmet from "helmet";
//importe express et deux middleware de securite
const app = express(); // cree app
app.use(express.json());  //lit req en json  et met dans req.body
app.use(helmet()); //ajout https
app.use(cors({origin: process.env.CLIENT_URL, credentials: true})); //front client url apppel api et envoy cookies


app.get('/api/v1/health', (req, res) => {
    res.json({status: 'ok'})
})
export default app; //export pour index et supertest

