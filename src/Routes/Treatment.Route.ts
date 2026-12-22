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
