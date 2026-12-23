import { Router } from "express";
import { notificationControllers } from "../Controllers/Notification.Controller";
import { verifyToken } from "../Middleware/jwt";

const notificationRouter = Router();

notificationRouter.use(verifyToken);

notificationRouter.get("/", notificationControllers.list);
notificationRouter.patch("/read", notificationControllers.markAllRead);

export { notificationRouter };