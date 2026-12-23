import { body, param } from "express-validator";

const textRule = (field: string, label: string) =>
  body(field)
    .isString()
    .withMessage(`El campo ${label} es obligatorio`)
    .bail()
    .trim()
    .notEmpty()
    .withMessage(`El campo ${label} es obligatorio`);

const dateRule = (field: string, label: string) =>
  body(field)
    .isISO8601()
    .withMessage(`La ${label} no es válida`);

const timesRules = [
  body("times")
    .optional()
    .isArray({ min: 1, max: 6 })
    .withMessage("Cargá entre 1 y 6 horarios")
    .bail()
    .custom((times: string[]) => new Set(times).size === times.length)
    .withMessage("No repitas horarios"),
  body("times.*")
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage("El horario no es válido"),
  body("days")
    .optional()
    .isArray({ min: 1, max: 7 })
    .withMessage("Elegí al menos un día"),
  body("days.*")
    .isInt({ min: 0, max: 6 })
    .withMessage("El día no es válido")
    .toInt(),
];

const validateTreatmentBody = [
  textRule("name", "nombre"),
  textRule("dose", "dosis"),
  textRule("instructions", "instrucciones"),
  dateRule("startDate", "fecha de inicio"),
  dateRule("endDate", "fecha de fin").optional(),
  ...timesRules,
];

const validateTreatmentUpdate = [
  textRule("name", "nombre").optional(),
  textRule("dose", "dosis").optional(),
  textRule("instructions", "instrucciones").optional(),
  dateRule("startDate", "fecha de inicio").optional(),
  dateRule("endDate", "fecha de fin").optional(),
  ...timesRules,
];

const validateTreatmentId = [
  param("treatmentId").isMongoId().withMessage("El tratamiento no es válido"),
];

export { validateTreatmentBody, validateTreatmentUpdate, validateTreatmentId };