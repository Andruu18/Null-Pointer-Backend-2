import { Router } from "express";
import { scamControllers } from "../Controllers/Scam.Controller";
import { verifyToken } from "../Middleware/jwt";
import { validateScamBody } from "../Middleware/Scam.Middleware";
import { validator } from "../Middleware/validator.middleware";

const scamRouter = Router();

scamRouter.post(
  "/analyze",
  verifyToken,
  validateScamBody,
  validator,
  scamControllers.analyze,
);

export { scamRouter };
