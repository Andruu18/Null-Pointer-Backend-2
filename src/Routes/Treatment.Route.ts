import { Router } from "express";
import { treatmentControllers } from "../Controllers/Treatment.Controller";
import { verifyToken } from "../Middleware/jwt";
import { authorize } from "../Middleware/Authorize.Middleware";
import {
    validateTreatmentBody,
    validateTreatmentId,
    validateTreatmentUpdate,
} from "../Middleware/Treatment.Middleware";
import { validator } from "../Middleware/validator.middleware";
import { CONSENT_CATEGORY } from "../Models/Consent.Model";
import { USER_ROLE } from "../Models/User.Model";

const treatmentRouter = Router({ mergeParams: true });

const canRead = authorize({
    roles: Object.values(USER_ROLE),
    person: true,
    permission: CONSENT_CATEGORY.MEDICATION,
});
const canWrite = authorize({
    roles: [USER_ROLE.OLDER_ADULT, USER_ROLE.CAREGIVER],
    person: true,
    permission: CONSENT_CATEGORY.MEDICATION,
});

treatmentRouter.get("/", verifyToken, canRead, treatmentControllers.list);
treatmentRouter.post(
    "/",
    verifyToken,
    canWrite,
    validateTreatmentBody,
    validator,
    treatmentControllers.create,
);
treatmentRouter.patch(
    "/:treatmentId",
    verifyToken,
    canWrite,
    validateTreatmentId,
    validateTreatmentUpdate,
    validator,
    treatmentControllers.update,
);
treatmentRouter.delete(
    "/:treatmentId",
    verifyToken,
    canWrite,
    validateTreatmentId,
    validator,
    treatmentControllers.remove,
);

export { treatmentRouter };