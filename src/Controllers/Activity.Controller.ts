import { Request, Response } from "express";
import { activityUseCases } from "../UseCases/Activity.UseCases";

const activityControllers = {
  getDay: async (req: Request, res: Response) => {
    try {
      const activities = await activityUseCases.getDay(req.user!.id);
      res.status(200).json(activities);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudieron obtener las actividades de hoy" });
    }
  },

  getUpcoming: async (req: Request, res: Response) => {
    try {
      const activities = await activityUseCases.getUpcoming(req.user!.id);
      res.status(200).json(activities);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudieron obtener los próximos eventos" });
    }
  },
};

export { activityControllers };