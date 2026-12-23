import { body } from "express-validator";

const INVALID = "La suscripción no es válida";

const validateEndpoint = [
  body("endpoint", INVALID)
    .isString()
    .bail()
    .isURL({ protocols: ["https"], require_protocol: true }),
];

const validateSubscription = [
  ...validateEndpoint,
  body(["keys.p256dh", "keys.auth"], INVALID).isString().bail().notEmpty(),
];

export { validateEndpoint, validateSubscription };