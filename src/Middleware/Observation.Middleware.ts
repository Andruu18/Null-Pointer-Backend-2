import { body } from "express-validator";

const validateObservationBody = [
  body("text")
    .isString()
    .withMessage("La observación es obligatoria")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("La observación es obligatoria")
    .bail()
    .isLength({ max: 1000 })
    .withMessage("La observación no puede superar los 1000 caracteres"),
];

export { validateObservationBody };
