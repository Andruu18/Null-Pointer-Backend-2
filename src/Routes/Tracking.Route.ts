import { Router } from "express";
import { trackingControllers } from "../Controllers/Tracking.Controller";
import { verifyToken } from "../Middleware/jwt";
import { authorize } from "../Middleware/Authorize.Middleware";
import { CONSENT_CATEGORY } from "../Models/Consent.Model";
import { USER_ROLE } from "../Models/User.Model";

const trackingRouter = Router({ mergeParams: true });

const canRead = authorize({
  roles: Object.values(USER_ROLE),
  person: true,
  permission: CONSENT_CATEGORY.TRACKING,
});

trackingRouter.get("/", verifyToken, canRead, trackingControllers.list);

export { trackingRouter };