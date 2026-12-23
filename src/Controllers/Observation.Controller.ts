import { Request, Response } from "express";
import { observationUseCases } from "../UseCases/Observation.UseCase";

const observationControllers = {
  create: async (req: Request, res: Response) => {
    try {
      const observation = await observationUseCases.create(
        String(req.params.groupId),
        req.personId!,
        req.user!.id,
        req.body.text,
      );
      res.status(201).json(observation);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudo registrar la observación" });
    }
  },
  list: async (req: Request, res: Response) => {
    try {
      const observations = await observationUseCases.list(
        String(req.params.groupId),
        req.personId!,
      );
      res.status(200).json(observations);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudieron obtener las observaciones" });
    }
  },
};

export { observationControllers };