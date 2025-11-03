import express from "express";
import cors from "cors";

import passport from "passport";
import cookieParser from "cookie-parser";
import "./config/jwt-authenticate.js";

import apiRoutes from "./routes/index.js";

import { ServerConfig } from "./config/index.js";
import { DATABASE } from "./utils/database/index.js";

const app = express();

app.use("/uploads", express.static("uploads"));
const corsOptions = {
  // origin: process.env.FRONTEND_HOST,
  origin: "*", // Allows all origins
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());
app.get("/", (req, res) => {
  res.send("Hello World!");
});
app.use("/api", apiRoutes);
app.listen(ServerConfig.PORT, async () => {
  console.log(`Server started on port ${ServerConfig.PORT}`);
  await DATABASE.connect(ServerConfig.DATABASE_URL);
  console.log("Mongo db connected");
});
