import { Router } from "express";
import { activityControllers } from "../Controllers/Activity.Controller";
import { verifyToken } from "../Middleware/jwt";

const activityRouter = Router();

activityRouter.get("/day", verifyToken, activityControllers.getDay);
activityRouter.get("/upcoming", verifyToken, activityControllers.getUpcoming);

export { activityRouter };