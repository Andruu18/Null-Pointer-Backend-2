import { Router } from "express";
import { intakeControllers } from "../Controllers/Intake.Controller";
import { verifyToken } from "../Middleware/jwt";

const intakeRouter = Router();

intakeRouter.get("/today", verifyToken, intakeControllers.listToday);
intakeRouter.patch("/:id/confirm", verifyToken, intakeControllers.confirm);
intakeRouter.patch("/:id/postpone", verifyToken, intakeControllers.postpone);
intakeRouter.patch("/:id/skip", verifyToken, intakeControllers.skip);

export { intakeRouter };