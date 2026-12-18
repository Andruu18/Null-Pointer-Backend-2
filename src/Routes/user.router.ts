import { Router } from "express";
import { getProfileController, updateProfileController } from "../Controllers/User.Controller";
import { auth, authorizeRoles } from "../Middleware/auth.middleware";
import { validateUserUpdate } from "../Middleware/validateUserUpdate.middleware";
import { USER_ROLE } from "../Models/user.models";

const router = Router();

const allowedRoles = [USER_ROLE.FAMILY, USER_ROLE.CAREGIVER, USER_ROLE.OLDER_ADULT];

router.get("/me", auth, authorizeRoles(...allowedRoles), getProfileController);
router.put(
  "/me",
  auth,
  authorizeRoles(...allowedRoles),
  validateUserUpdate,
  updateProfileController
);

export default router;
