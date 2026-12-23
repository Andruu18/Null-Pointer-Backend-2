import { Router } from "express";
import { alertControllers } from "../Controllers/Alert.Controller";
import { validateSosBody } from "../Middleware/Alert.Middleware";
import { authorizeRoles, verifyToken } from "../Middleware/jwt";
import { validator } from "../Middleware/validator.middleware";
import { USER_ROLE } from "../Models/User.Model";

const alertRouter = Router();
const onlyContacts = authorizeRoles(USER_ROLE.FAMILY, USER_ROLE.CAREGIVER);

alertRouter.use(verifyToken);

alertRouter.get("/", alertControllers.list);
alertRouter.post(
  "/sos",
  authorizeRoles(USER_ROLE.OLDER_ADULT),
  validateSosBody,
  validator,
  alertControllers.createSos,
);
alertRouter.patch("/:id/acknowledge", onlyContacts, alertControllers.acknowledge);
alertRouter.patch("/:id/resolve", onlyContacts, alertControllers.resolve);

export { alertRouter };