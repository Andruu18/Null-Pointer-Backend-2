import { body } from "express-validator";

const validateSosBody = [
  body("groupId").isMongoId().withMessage("El grupo no es válido"),
  body("location").optional().isObject().withMessage("La ubicación no es válida"),
  body("location.lat")
    .if(body("location").exists())
    .isFloat({ min: -90, max: 90 })
    .withMessage("La ubicación no es válida")
    .toFloat(),
  body("location.lng")
    .if(body("location").exists())
    .isFloat({ min: -180, max: 180 })
    .withMessage("La ubicación no es válida")
    .toFloat(),
];

export { validateSosBody };