const express = require("express");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const router = require("./routes/app");
// const db = require("./config/Database.js");


dotenv.config();
const app = express();

app.use(cors());
app.use(cors({
    credentials: true,
    origin: "http://localhost:3001"
}));

app.use(cookieParser());
app.use(express.json());
app.use(router);
 
app.listen(4000, ()=> console.log('Server running at port 4000'));
