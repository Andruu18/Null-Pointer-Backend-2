import { Router } from "express";
import { userControllers } from "../Controllers/User.Controller";
import { verifyToken } from "../Middleware/jwt";
import {
  loginLimiter,
  validateAvatarBody,
  validateLoginBody,
  validateProfileBody,
  validateRegisterBody,
} from "../Middleware/User.Middleware";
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
userRouter.put(
  "/me",
  verifyToken,
  validateProfileBody,
  validator,
  userControllers.updateProfile,
);
userRouter.put(
  "/me/avatar",
  verifyToken,
  validateAvatarBody,
  validator,
  userControllers.setAvatar,
);
userRouter.delete("/me/avatar", verifyToken, userControllers.removeAvatar);

export { userRouter };