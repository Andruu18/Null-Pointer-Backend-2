import { Router } from "express";
import { intakeControllers } from "../Controllers/Intake.Controller";
import { verifyToken } from "../Middleware/jwt";

const intakeRouter = Router();

intakeRouter.get("/today", verifyToken, intakeControllers.listToday);
intakeRouter.patch("/:id/confirm", verifyToken, intakeControllers.confirm);

export { intakeRouter };