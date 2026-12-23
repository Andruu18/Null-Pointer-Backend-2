import { Router } from "express";
import {
  activityControllers,
  personActivityControllers,
} from "../Controllers/Activity.Controller";
import {
  validateActivityBody,
  validateActivityId,
  validateActivityUpdate,
  validateCompleteActivity,
  validateOccurrence,
} from "../Middleware/Activity.Middleware";
import { authorize } from "../Middleware/Authorize.Middleware";
import { CONSENT_CATEGORY } from "../Models/Consent.Model";
import { USER_ROLE } from "../Models/User.Model";
import { verifyToken } from "../Middleware/jwt";
import { validator } from "../Middleware/validator.middleware";

const activityRouter = Router();

activityRouter.post("/", verifyToken, activityControllers.create);
activityRouter.get("/day", verifyToken, activityControllers.getDay);
activityRouter.get("/upcoming", verifyToken, activityControllers.getUpcoming);
activityRouter.put("/occurrence/:id", verifyToken, activityControllers.updateOccurrence);
activityRouter.patch(
  "/:id/complete",
  verifyToken,
  validateCompleteActivity,
  validator,
  activityControllers.complete,
);

const personActivityRouter = Router({ mergeParams: true });
const canManage = authorize({
  roles: Object.values(USER_ROLE),
  person: true,
  permission: CONSENT_CATEGORY.AGENDA,
});

personActivityRouter.get("/", verifyToken, canManage, personActivityControllers.list);
personActivityRouter.post(
  "/",
  verifyToken,
  canManage,
  validateActivityBody,
  validator,
  personActivityControllers.create,
);
personActivityRouter.patch(
  "/:activityId",
  verifyToken,
  canManage,
  validateActivityId,
  validateActivityUpdate,
  validator,
  personActivityControllers.update,
);
personActivityRouter.patch(
  "/:activityId/occurrence",
  verifyToken,
  canManage,
  validateActivityId,
  validateOccurrence,
  validator,
  personActivityControllers.editOccurrence,
);
personActivityRouter.patch(
  "/:activityId/cancel",
  verifyToken,
  canManage,
  validateActivityId,
  validator,
  personActivityControllers.cancel,
);

export { activityRouter, personActivityRouter };