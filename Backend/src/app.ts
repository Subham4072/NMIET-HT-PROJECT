// Backend/src/app.ts
import express from "express";
import cors from "cors";
import locationRoutes from "./routes/locationRoutes";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/markers", locationRoutes);

export default app;
