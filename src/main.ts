import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./Config/connectDB";
import userRouter from "./Routes/user.router";
import helpRequestRouter from "./Routes/helpRequest.router";
import { statusPage } from "./statusPage";

dotenv.config();

const app = express();

app.use(express.json());

app.get("/", (_req, res) => {
  res.send("API running");
});

app.get("/help-requests/:id/status-page", (req, res) => {
  const id = typeof req.params.id === "string" ? req.params.id : req.params.id?.[0] ?? "";
  res.type("html").send(statusPage(id));
});

app.use("/users", userRouter);
app.use("/help-requests", helpRequestRouter);

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Error al iniciar el servidor:", error);
    process.exit(1);
  }
};

start();
