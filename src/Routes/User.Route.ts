import { Router } from "express";
import { userControllers } from "../Controllers/User.Controller";
import { verifyToken } from "../Middleware/jwt";
import {
  loginLimiter,
  validateLoginBody,
  validateRegisterBody} from "./../Middleware/User.Middleware"
import { validator } from "../Middleware/validator.middleware";

const userRouter = Router();

userRouter.post(
  "/register",
  validateRegisterBody,
  validator,
  userControllers.create,
);
userRouter.post(
  "/login",
  loginLimiter,
  validateLoginBody,
  validator,
  userControllers.checkCredentials,
);
userRouter.get("/me", verifyToken, userControllers.getProfile);

export { userRouter };