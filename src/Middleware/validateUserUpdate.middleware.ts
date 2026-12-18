import { Request, Response, NextFunction } from "express";

const ALLOWED_FIELDS = ["name", "lastname", "email"];

export const validateUserUpdate = (req: Request, res: Response, next: NextFunction) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    res.status(400).json({ message: "INVALID_BODY" });
    return;
  }

  const keys = Object.keys(body);
  if (keys.length === 0) {
    res.status(400).json({ message: "EMPTY_UPDATE" });
    return;
  }

  const invalid = keys.some(
    (key) => !ALLOWED_FIELDS.includes(key) || typeof body[key] !== "string" || body[key].trim() === ""
  );
  if (invalid) {
    res.status(400).json({ message: "INVALID_FIELD" });
    return;
  }

  next();
};
