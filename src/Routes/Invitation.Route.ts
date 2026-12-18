import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { invitationControllers } from "../Controllers/Invitation.Controller";
import { verifyToken } from "../Middleware/jwt";

const invitationRouter = Router();

const invitationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Demasiados intentos. Probá de nuevo en 15 minutos." },
});

invitationRouter.use(verifyToken, invitationLimiter);

invitationRouter.get("/:code", invitationControllers.preview);
invitationRouter.post("/:code/accept", invitationControllers.accept);
invitationRouter.post("/:code/reject", invitationControllers.reject);

export { invitationRouter };