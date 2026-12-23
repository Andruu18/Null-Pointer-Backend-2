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

const treatmentControllers = {
  create: async (req: Request, res: Response) => {
    try {
      const { name, dose, instructions, times, days, startDate, endDate } = req.body;
      const treatment = await treatmentUseCases.create(req.personId!, req.user!.id, {
        name,
        dose,
        instructions,
        times,
        days,
        startDate: new Date(startDate),
        endDate: toDate(endDate),
      });
      res.status(201).json(treatment);
    } catch (error) {
      handleError(res, error, "No se pudo registrar el tratamiento");
    }
  },
  list: async (req: Request, res: Response) => {
    try {
      const treatments = await treatmentUseCases.list(req.personId!);
      res.status(200).json(treatments);
    } catch (error) {
      handleError(res, error, "No se pudieron obtener los tratamientos");
    }
  },
  update: async (req: Request, res: Response) => {
    try {
      const { name, dose, instructions, times, days, startDate, endDate } = req.body;
      const treatment = await treatmentUseCases.update(
        String(req.params.treatmentId),
        req.personId!,
        req.user!.id,
        {
          name,
          dose,
          instructions,
          times,
          days,
          startDate: toDate(startDate),
          endDate: toDate(endDate),
        },
      );
      if (!treatment) {
        return res.status(404).json({ message: "Tratamiento no encontrado" });
      }
      res.status(200).json(treatment);
    } catch (error) {
      handleError(res, error, "No se pudo modificar el tratamiento");
    }
  },
  remove: async (req: Request, res: Response) => {
    try {
      const treatment = await treatmentUseCases.remove(
        String(req.params.treatmentId),
        req.personId!,
      );
      if (!treatment) {
        return res.status(404).json({ message: "Tratamiento no encontrado" });
      }
      res.status(200).json({ message: "Tratamiento eliminado" });
    } catch (error) {
      handleError(res, error, "No se pudo eliminar el tratamiento");
    }
  },
};

export { treatmentControllers };