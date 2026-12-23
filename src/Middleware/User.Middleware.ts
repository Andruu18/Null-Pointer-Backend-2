import { body } from "express-validator";
import { rateLimit } from "express-rate-limit";
import { USER_ROLE } from "../Models/User.Model";


const validateProfileBody = [
  body("name").trim().notEmpty().withMessage("El campo nombre es obligatorio"),
  body("lastname")
    .trim()
    .notEmpty()
    .withMessage("El campo apellido es obligatorio"),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("El campo correo es obligatorio")
    .bail()
    .isEmail()
    .withMessage("El correo no es válido"),
  body("phone")
    .trim()
    .notEmpty()
    .withMessage("El campo teléfono es obligatorio")
    .bail()
    .matches(/^[0-9+\-\s()]{6,20}$/)
    .withMessage("El teléfono no es válido"),
];

const validateRegisterBody = [
  ...validateProfileBody,
  body("password")
    .notEmpty()
    .withMessage("El campo contraseña es obligatorio")
    .bail()
    .isLength({ min: 8 })
    .withMessage("La contraseña debe tener al menos 8 caracteres"),
  body("role")
    .notEmpty()
    .withMessage("El campo rol es obligatorio")
    .bail()
    .isIn(Object.values(USER_ROLE))
    .withMessage("El rol no es válido"),
];


const validateAvatarBody = [
  body("avatar", "La foto no es válida")
    .isString()
    .bail()
    .isLength({ max: 80_000 })
    .withMessage("La foto es demasiado grande")
    .bail()
    .matches(/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/),
];

const validateLoginBody = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("El campo correo es obligatorio")
    .bail()
    .isEmail()
    .withMessage("El correo no es válido"),
  body("password").notEmpty().withMessage("El campo contraseña es obligatorio"),
];


const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Demasiados intentos. Probá de nuevo en 15 minutos." },
});

export {
  validateAvatarBody,
  validateProfileBody,
  validateRegisterBody,
  validateLoginBody,
  loginLimiter,
};