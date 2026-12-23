import { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import { intakeUseCases } from "../UseCases/Intake.UseCase";

const intakeControllers = {
  listToday: async (req: Request, res: Response) => {
    try {
      res.status(200).json(await intakeUseCases.listToday(req.user!.id));
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudieron obtener las tomas" });
    }
  },
  confirm: async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);
      const intake = isValidObjectId(id)
        ? await intakeUseCases.confirm(id, req.user!.id)
        : null;
      if (!intake) {
        return res.status(404).json({ message: "Toma no encontrada o ya confirmada" });
      }
      res.status(200).json(intake);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudo confirmar la toma" });
    }
  },
};

export { intakeControllers };