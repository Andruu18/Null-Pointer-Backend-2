import { body, param } from "express-validator";
import { RECURRENCE } from "../Models/Activity.Model";

const validateCompleteActivity = [
  param("id").isMongoId().withMessage("La actividad no es válida"),
  body("originalDate")
    .notEmpty()
    .withMessage("El campo fecha es obligatorio")
    .bail()
    .isISO8601()
    .withMessage("La fecha no es válida"),
];

const activityRules = [
  body(["description", "place", "notes"])
    .optional()
    .isString()
    .withMessage("Hay un texto que no es válido")
    .bail()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Los textos pueden tener hasta 500 caracteres"),
  body("reminderMinutes")
    .optional()
    .isInt({ min: 0, max: 10080 })
    .withMessage("La anticipación del aviso no es válida")
    .toInt(),
  body("recurrence")
    .optional()
    .isIn(Object.values(RECURRENCE))
    .withMessage("La repetición no es válida"),
];

const titleRule = () =>
  body("title")
    .isString()
    .withMessage("El título es obligatorio")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("El título es obligatorio");

const dateRule = () =>
  body("date").isISO8601().withMessage("La fecha y la hora no son válidas");

const validateActivityBody = [titleRule(), dateRule(), ...activityRules];
const validateActivityUpdate = [
  titleRule().optional(),
  dateRule().optional(),
  ...activityRules,
];
const validateActivityId = [
  param("activityId").isMongoId().withMessage("La actividad no es válida"),
];

const validateOccurrence = [
  body("originalDate").isISO8601().withMessage("Falta indicar qué día se modifica"),
  titleRule().optional(),
  dateRule().optional(),
  body("place").optional().isString().withMessage("El lugar no es válido").bail().trim(),
  body("cancelled")
    .optional()
    .isBoolean()
    .withMessage("El valor de cancelado no es válido")
    .toBoolean(),
];

export {
  validateOccurrence,
  validateCompleteActivity,
  validateActivityBody,
  validateActivityUpdate,
  validateActivityId,
};