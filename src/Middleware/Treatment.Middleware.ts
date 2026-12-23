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

const validateTreatmentBody = [
  textRule("name", "nombre"),
  textRule("dose", "dosis"),
  textRule("instructions", "instrucciones"),
  dateRule("startDate", "fecha de inicio"),
  dateRule("endDate", "fecha de fin").optional(),
];

const validateTreatmentUpdate = [
  textRule("name", "nombre").optional(),
  textRule("dose", "dosis").optional(),
  textRule("instructions", "instrucciones").optional(),
  dateRule("startDate", "fecha de inicio").optional(),
  dateRule("endDate", "fecha de fin").optional(),
];

const validateTreatmentId = [
  param("treatmentId").isMongoId().withMessage("El tratamiento no es válido"),
];

export { validateTreatmentBody, validateTreatmentUpdate, validateTreatmentId };