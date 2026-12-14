import express from "express";
import cors from "cors";

const app = express();

app.use(express.json());

app.use(cors({
  origin: "http://localhost:5173"
}));

app.get("/health", (_req, res) => {
  res.status(200).json({
    message: "Backend funcionando correctamente"
  });
});

export default app;