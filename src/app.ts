import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import { connectDB } from "./Config/connectDB"; // igual que el nombre real del archivo
import { scamRouter } from "./Routes/Scam.Route";
import { userRouter } from "./Routes/User.Route";
import { groupRouter } from "./Routes/Group.Route";
import { invitationRouter } from "./Routes/Invitation.Route";

const app = express();

// Necesario en Vercel para que el límite de intentos de login vea la IP real
app.set("trust proxy", 1);

const localFrontendUrl = "http://localhost:5173";
const configuredFrontendUrl = process.env.FRONTEND_URL ?? process.env.APP_URL;
const allowedOrigins = new Set(
  [localFrontendUrl, configuredFrontendUrl]
    .filter((origin): origin is string => Boolean(origin))
    .map((origin) => origin.replace(/\/$/, "")),
);

app.use(express.json());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin.replace(/\/$/, ""))) {
        return callback(null, true);
      }
      return callback(new Error("Origen no permitido por CORS"));
    },
  }),
);

// En Vercel una instancia puede atender varias solicitudes. connectDB reutiliza
// la misma conexión y evita abrir una conexión nueva en cada invocación.
app.use(async (_req: Request, res: Response, next: NextFunction) => {
  try {
    await connectDB();
    next();
  } catch {
    res.status(503).json({ message: "Base de datos no disponible" });
  }
});

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/", userRouter);
app.use("/groups", groupRouter);
app.use("/invitations", invitationRouter);
app.use("/scams", scamRouter);

export default app;