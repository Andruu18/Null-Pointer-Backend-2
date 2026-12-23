import { body, param } from "express-validator";

const validateCompleteActivity = [
  param("id").isMongoId().withMessage("La actividad no es válida"),
  body("originalDate")
    .notEmpty()
    .withMessage("El campo fecha es obligatorio")
    .bail()
    .isISO8601()
    .withMessage("La fecha no es válida"),
];

export { validateCompleteActivity };
