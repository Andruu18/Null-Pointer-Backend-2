import { Request, Response } from "express";
import { preferencesUseCases } from "../UseCases/Preferences.UseCase";

const preferencesControllers = {
  get: async (req: Request, res: Response) => {
    try {
      const preferences = await preferencesUseCases.get(req.user!.id);
      res.status(200).json({ preferences });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudieron obtener tus preferencias" });
    }
  },

  save: async (req: Request, res: Response) => {
    try {
      const { fontSize, highContrast, darkMode, readAloud } = req.body;
      await preferencesUseCases.save(req.user!.id, {
        fontSize,
        highContrast,
        darkMode,
        readAloud,
      });
      res.status(200).json({ message: "Preferencias guardadas" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudieron guardar tus preferencias" });
    }
  },
};

export { preferencesControllers };