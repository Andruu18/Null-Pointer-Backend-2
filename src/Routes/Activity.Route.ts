import { Router } from "express";
import { activityControllers } from "../Controllers/Activity.Controller";
import { validateCompleteActivity } from "../Middleware/Activity.Middleware";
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

export { activityRouter };