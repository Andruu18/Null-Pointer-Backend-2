import { Router } from "express";
import { body } from "express-validator";
import { preferencesControllers } from "../Controllers/Preferences.Controller";
import { verifyToken } from "../Middleware/jwt";
import { validator } from "../Middleware/validator.middleware";
import { FONT_SIZE } from "../Models/Preferences.Model";

const preferencesRouter = Router();

const validatePreferences = [
  body("fontSize", "El tamaño de letra no es válido").isIn(
    Object.values(FONT_SIZE),
  ),
  body(
    ["highContrast", "darkMode", "dictation"],
    "La preferencia debe ser true o false",
  ).custom((value) => typeof value === "boolean"),
];

preferencesRouter.use(verifyToken);

preferencesRouter.get("/", preferencesControllers.get);
preferencesRouter.put(
  "/",
  validatePreferences,
  validator,
  preferencesControllers.save,
);

export { preferencesRouter };
