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
  listTodayByPerson: async (req: Request, res: Response) => {
    try {
      res.status(200).json(await intakeUseCases.listToday(req.personId!));
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudieron obtener las tomas" });
    }
  },
  confirmByCompanion: async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);
      const intake = isValidObjectId(id)
        ? await intakeUseCases.confirmByCompanion(id, req.personId!, req.user!.id)
        : null;
      if (!intake) {
        return res.status(404).json({ message: "Toma no encontrada o ya registrada" });
      }
      res.status(200).json(intake);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudo registrar la toma" });
    }
  },
  postpone: async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);
      const minutes = Number(req.body?.minutes);
      if (![15, 30, 60].includes(minutes)) {
        return res.status(400).json({ message: "Elegí 15, 30 o 60 minutos" });
      }
      const intake = isValidObjectId(id)
        ? await intakeUseCases.postpone(id, req.user!.id, minutes)
        : null;
      if (!intake) {
        return res.status(404).json({ message: "Toma no encontrada o ya registrada" });
      }
      res.status(200).json(intake);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudo posponer la toma" });
    }
  },
  skip: async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);
      const intake = isValidObjectId(id)
        ? await intakeUseCases.skip(id, req.user!.id)
        : null;
      if (!intake) {
        return res.status(404).json({ message: "Toma no encontrada o ya registrada" });
      }
      res.status(200).json(intake);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudo omitir la toma" });
    }
  },
};

export { intakeControllers };