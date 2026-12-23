import { body } from "express-validator";
import { rateLimit } from "express-rate-limit";
import { USER_ROLE } from "../Models/User.Model";


const NAME = /^[\p{L}\p{M}.'’ -]+$/u;

const nameRule = (field: "name" | "lastname", label: string) =>
  body(field)
    .isString()
    .withMessage(`El campo ${label} es obligatorio`)
    .bail()
    .trim()
    .notEmpty()
    .withMessage(`El campo ${label} es obligatorio`)
    .bail()
    .isLength({ min: 2, max: 50 })
    .withMessage(`El ${label} debe tener entre 2 y 50 letras`)
    .bail()
    .matches(NAME)
    .withMessage(`El ${label} solo puede tener letras`);

const emailRule = () =>
  body("email")
    .isString()
    .withMessage("El campo correo es obligatorio")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("El campo correo es obligatorio")
    .bail()
    .isEmail()
    .withMessage("El correo no es válido");


const phoneRule = () =>
  body("phone")
    .isString()
    .withMessage("El campo teléfono es obligatorio")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("El campo teléfono es obligatorio")
    .bail()
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage("El teléfono solo puede tener números")
    .bail()
    .custom((value: string) => {
      const digits = value.replace(/\D/g, "").length;
      return digits >= 8 && digits <= 15;
    })
    .withMessage("El teléfono debe tener entre 8 y 15 números");

const validateProfileBody = [
  nameRule("name", "nombre"),
  nameRule("lastname", "apellido"),
  emailRule(),
  phoneRule(),
];

const validateRegisterBody = [
  ...validateProfileBody,
  body("password")
    .isString()
    .withMessage("El campo contraseña es obligatorio")
    .bail()
    .notEmpty()
    .withMessage("El campo contraseña es obligatorio")
    .bail()
    .isLength({ min: 8 })
    .withMessage("La contraseña debe tener al menos 8 caracteres")
    .bail()
    .matches(/\p{L}/u)
    .withMessage("La contraseña debe tener al menos una letra")
    .bail()
    .matches(/\d/)
    .withMessage("La contraseña debe tener al menos un número")
    .bail()
    // bcrypt solo usa los primeros 72 bytes
    .custom((value: string) => Buffer.byteLength(value) <= 72)
    .withMessage("La contraseña es demasiado larga"),
  body("role")
    .notEmpty()
    .withMessage("El campo rol es obligatorio")
    .bail()
    .isString()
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
  emailRule(),
  body("password")
    .isString()
    .withMessage("El campo contraseña es obligatorio")
    .bail()
    .notEmpty()
    .withMessage("El campo contraseña es obligatorio"),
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