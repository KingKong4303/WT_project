import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import stockRoutes from "./routes/stockRoutes.js";
import axios from "axios";
import userRoutes from "./routes/userRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://localhost:27017/scammersDB")
  .then(() => console.log("? MongoDB connected"))
  .catch(err => console.log(err));

app.use("/api/stocks", stockRoutes);
app.use("/api/users", userRoutes);

const PORT = 5001;
app.listen(PORT, () => console.log(`?? Server running on port ${PORT}`));
