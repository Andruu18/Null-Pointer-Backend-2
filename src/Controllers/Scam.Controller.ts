import { Request, Response } from "express";
import { scamUseCases } from "../UseCases/Scam.UseCases";

const scamControllers = {
  analyze: async (req: Request, res: Response) => {
    try {
      // El middleware ya validó y recortó el mensaje
      const { message } = req.body;
      const result = await scamUseCases.analyze(req.user!.id, message);
      res.status(200).json(result);
    } catch (error) {
      if (error instanceof Error && error.message === "SCAM-DAILY-LIMIT") {
        return res.status(429).json({
          message: "Llegaste al máximo de consultas por hoy. Probá de nuevo mañana",
        });
      }
      if (error instanceof Error && error.message === "GEMINI-NOT-CONFIGURED") {
        return res
          .status(503)
          .json({ message: "El análisis de estafas no está configurado" });
      }
      if (error instanceof Error && error.name === "TimeoutError") {
        return res
          .status(504)
          .json({ message: "El análisis tardó demasiado. Probá de nuevo" });
      }
      console.log(error);
      res.status(502).json({
        message: "No se pudo analizar el mensaje. Probá de nuevo más tarde",
      });
    }
  },
};

export { scamControllers };
