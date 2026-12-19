import { Router } from "express";
import { activityControllers } from "../Controllers/Activity.Controller";
import { verifyToken } from "../Middleware/jwt";

const activityRouter = Router();

activityRouter.post("/", verifyToken, activityControllers.create);
activityRouter.get("/day", verifyToken, activityControllers.getDay);
activityRouter.get("/upcoming", verifyToken, activityControllers.getUpcoming);
activityRouter.put("/occurrence/:id", verifyToken, activityControllers.updateOccurrence);

export { activityRouter };