import { Request, Response } from "express";
import { notificationUseCases } from "../UseCases/Notification.UseCase";

// Cada persona ve solo las suyas: el id sale del token
const notificationControllers = {
  list: async (req: Request, res: Response) => {
    try {
      res.status(200).json(await notificationUseCases.list(req.user!.id));
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudieron obtener tus notificaciones" });
    }
  },

  markAllRead: async (req: Request, res: Response) => {
    try {
      await notificationUseCases.markAllRead(req.user!.id);
      res.status(200).json({ message: "Notificaciones leídas" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudieron marcar como leídas" });
    }
  },
};

export { notificationControllers };