import { Router } from "express";
import { intakeControllers } from "../Controllers/Intake.Controller";
import { authorize } from "../Middleware/Authorize.Middleware";
import { verifyToken } from "../Middleware/jwt";
import { CONSENT_CATEGORY } from "../Models/Consent.Model";
import { USER_ROLE } from "../Models/User.Model";

const intakeRouter = Router();

intakeRouter.get("/today", verifyToken, intakeControllers.listToday);
intakeRouter.patch("/:id/confirm", verifyToken, intakeControllers.confirm);
intakeRouter.patch("/:id/postpone", verifyToken, intakeControllers.postpone);
intakeRouter.patch("/:id/skip", verifyToken, intakeControllers.skip);

const personIntakeRouter = Router({ mergeParams: true });

const canAccompany = authorize({
  roles: [USER_ROLE.CAREGIVER, USER_ROLE.FAMILY],
  person: true,
  permission: CONSENT_CATEGORY.MEDICATION,
});

personIntakeRouter.get("/today", verifyToken, canAccompany, intakeControllers.listTodayByPerson);
personIntakeRouter.patch(
  "/:id/confirm",
  verifyToken,
  canAccompany,
  intakeControllers.confirmByCompanion,
);

export { intakeRouter, personIntakeRouter };