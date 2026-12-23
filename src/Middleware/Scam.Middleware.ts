import { body } from "express-validator";

const validateScamBody = [
  body("message")
    .isString()
    .withMessage("El mensaje debe ser texto")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("El mensaje es obligatorio")
    .bail()
    .isLength({ min: 10 })
    .withMessage("El mensaje debe tener al menos 10 caracteres")
    .bail()
    .isLength({ max: 1000 })
    .withMessage("El mensaje no puede superar 1000 caracteres"),
];

export { validateScamBody };
