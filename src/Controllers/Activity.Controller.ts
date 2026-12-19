import { Request, Response } from "express";
import { activityUseCases } from "../UseCases/Activity.UseCases";

const activityControllers = {
    create: async (req: Request, res: Response) => {
    try {
      const { title, date, place, recurrence } = req.body;
      const parsedDate = new Date(date);

      if (!title || Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: "Faltan el título o la fecha" });
      }

      const activity = await activityUseCases.create(req.user!.id, {
        title,
        date: parsedDate,
        place,
        recurrence,
      });
      res.status(201).json(activity);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudo crear la actividad" });
    }
  },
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