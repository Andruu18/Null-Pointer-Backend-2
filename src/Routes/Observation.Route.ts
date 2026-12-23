import { Router } from "express";
import { observationControllers } from "../Controllers/Observation.Controller";
import { verifyToken } from "../Middleware/jwt";
import { authorize } from "../Middleware/Authorize.Middleware";
import { validateObservationBody } from "../Middleware/Observation.Middleware";
import { validator } from "../Middleware/validator.middleware";
import { CONSENT_CATEGORY } from "../Models/Consent.Model";
import { USER_ROLE } from "../Models/User.Model";

const observationRouter = Router({ mergeParams: true });

const canRead = authorize({
    roles: Object.values(USER_ROLE),
    person: true,
    permission: CONSENT_CATEGORY.TRACKING,
});
const canWrite = authorize({
    roles: [USER_ROLE.CAREGIVER, USER_ROLE.FAMILY],
    person: true,
    permission: CONSENT_CATEGORY.TRACKING,
});

observationRouter.get("/", verifyToken, canRead, observationControllers.list);
observationRouter.post(
    "/",
    verifyToken,
    canWrite,
    validateObservationBody,
    validator,
    observationControllers.create,
);

export { observationRouter };