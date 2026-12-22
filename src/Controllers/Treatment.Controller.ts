import { Request, Response } from "express";
import { treatmentUseCases } from "../UseCases/Treatment.UseCase";

const toDate = (value?: string) => (value ? new Date(value) : undefined);

const handleError = (res: Response, error: unknown, message: string) => {
  if (error instanceof Error && error.message === "INVALID-DATES") {
    return res
      .status(400)
      .json({ message: "La fecha de fin no puede ser anterior a la de inicio" });
  }
  console.log(error);
  return res.status(500).json({ message });
};

