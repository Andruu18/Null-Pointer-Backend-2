import { body, query } from "express-validator";
import { CONSENT_CATEGORY } from "../Models/Consent.Model";

const validateGroupBody = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("El campo nombre es obligatorio")
    .bail()
    .isLength({ min: 2, max: 60 })
    .withMessage("El nombre debe tener entre 2 y 60 caracteres"),
];


const validateMemberUpdateBody = [
  body("isAdmin")
    .exists()
    .withMessage("El campo isAdmin es obligatorio")
    .bail()
    .custom((value) => typeof value === "boolean")
    .withMessage("isAdmin debe ser true o false"),
];

const validateConsentBody = [
  body("memberId")
    .notEmpty()
    .withMessage("El campo integrante es obligatorio")
    .bail()
    .isMongoId()
    .withMessage("El integrante no es válido"),
  body("category")
    .notEmpty()
    .withMessage("El campo categoría es obligatorio")
    .bail()
    .isIn(Object.values(CONSENT_CATEGORY))
    .withMessage("La categoría no es válida"),
  body("granted")
    .exists()
    .withMessage("El campo granted es obligatorio")
    .bail()
    .custom((value) => typeof value === "boolean")
    .withMessage("granted debe ser true o false"),
];


const validateHistoryQuery = [
  query("before")
    .optional()
    .isISO8601()
    .withMessage("La fecha no es válida"),
];

export {
  validateGroupBody,
  validateMemberUpdateBody,
  validateConsentBody,
  validateHistoryQuery,
};