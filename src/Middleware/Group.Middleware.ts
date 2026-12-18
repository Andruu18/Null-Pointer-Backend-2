import { body } from "express-validator";
import { CONSENT_CATEGORY } from "../Models/Consent.Model";
import { USER_ROLE } from "../Models/User.Model";

const validateGroupBody = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("El campo nombre es obligatorio")
    .bail()
    .isLength({ min: 2, max: 60 })
    .withMessage("El nombre debe tener entre 2 y 60 caracteres"),
];

const validateInvitationBody = [
  body("role")
    .notEmpty()
    .withMessage("El campo rol es obligatorio")
    .bail()
    .isIn(Object.values(USER_ROLE))
    .withMessage("El rol no es válido"),
];

const validateMemberUpdateBody = [
  body("role").custom((_value, { req }) => {
    if (req.body.role === undefined && req.body.isAdmin === undefined) {
      throw new Error("Enviá al menos el rol o isAdmin");
    }
    return true;
  }),
  body("role")
    .optional()
    .isIn(Object.values(USER_ROLE))
    .withMessage("El rol no es válido"),
  body("isAdmin")
    .optional()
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

export {
  validateGroupBody,
  validateInvitationBody,
  validateMemberUpdateBody,
  validateConsentBody,
};