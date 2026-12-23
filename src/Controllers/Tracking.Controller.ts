import { Request, Response } from "express";
import { trackingUseCases } from "../UseCases/Tracking.UseCase";

const isDay = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

const trackingControllers = {
  list: async (req: Request, res: Response) => {
    try {
      const { from, to = from } = req.query;
      if (!isDay(from) || !isDay(to)) {
        return res.status(400).json({ message: "Usá fechas con formato AAAA-MM-DD" });
      }

      const start = new Date(`${from}T00:00:00.000-03:00`);
      const end = new Date(`${to}T23:59:59.999-03:00`);
      if (!(start <= end)) {
        return res.status(400).json({ message: "Rango de fechas inválido" });
      }
      if (end.getTime() - start.getTime() > 92 * 24 * 60 * 60 * 1000) {
        return res.status(400).json({ message: "El rango máximo es de 3 meses" });
      }

      const tracking = await trackingUseCases.list(
        String(req.params.groupId),
        req.personId!,
        req.user!.id,
        start,
        end,
      );
      res.status(200).json(tracking);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudo obtener el historial" });
    }
  },
};

export { trackingControllers };