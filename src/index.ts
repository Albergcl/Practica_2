import express from "express";
import { connectMongoDB } from "./mongo";
import dotenv from "dotenv";
import routerBooks from "./routes";

dotenv.config();

connectMongoDB();

const app = express();
app.use(express.json());
app.use("/api/books", routerBooks);


app.listen(3000, () => {
    console.log("Server is running on port 3000");
});