import { Router } from "express";
import { scamControllers } from "../Controllers/Scam.Controller";
import { authorizeRoles, verifyToken } from "../Middleware/jwt";
import { validateScamBody } from "../Middleware/Scam.Middleware";
import { validator } from "../Middleware/validator.middleware";
import { USER_ROLE } from "../Models/User.Model";

const scamRouter = Router();

scamRouter.post(
  "/analyze",
  verifyToken,
  authorizeRoles(USER_ROLE.OLDER_ADULT),
  validateScamBody,
  validator,
  scamControllers.analyze,
);

export { scamRouter };
