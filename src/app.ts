import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import { connectDB } from "./Config/connectDB";
import { scamRouter } from "./Routes/Scam.Route";
import { userRouter } from "./Routes/User.Route";
import { groupRouter } from "./Routes/Group.Route";
import { invitationRouter } from "./Routes/Invitation.Route";
import { activityRouter, personActivityRouter } from "./Routes/Activity.Route";
import { treatmentRouter } from "./Routes/Treatment.Route";
import { pushRouter } from "./Routes/Push.Route";
import { preferencesRouter } from "./Routes/Preferences.Route";
import { intakeRouter, personIntakeRouter } from "./Routes/Intake.Route";
import { notificationRouter } from "./Routes/Notification.Route";
import { observationRouter } from "./Routes/Observation.Route";
import { alertRouter } from "./Routes/Alert.Route";
import { trackingRouter } from "./Routes/Tracking.Route";

const app = express();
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
app.use("/agenda", activityRouter);
app.use("/groups/:groupId/people/:personId/activities", personActivityRouter);
app.use("/groups", groupRouter);
app.use("/invitations", invitationRouter);
app.use("/scams", scamRouter);
app.use("/groups/:groupId/people/:personId/treatments", treatmentRouter);
app.use("/push", pushRouter);
app.use("/preferences", preferencesRouter);
app.use("/intakes", intakeRouter);
app.use("/groups/:groupId/people/:personId/intakes", personIntakeRouter);
app.use("/notifications", notificationRouter);
app.use("/groups/:groupId/people/:personId/observations", observationRouter);
app.use("/alerts", alertRouter);
app.use("/groups/:groupId/people/:personId/tracking", trackingRouter);

export default app;