import { Request, Response } from "express";
import { consentUseCases } from "../UseCases/Consent.UseCase";

const consentControllers = {
  list: async (req: Request, res: Response) => {
    try {
      const consents = await consentUseCases.list(
        req.params.groupId as string,
        req.params.personId as string,
        req.user!.id,
      );
      res.status(200).json(consents);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudieron obtener los permisos" });
    }
  },

  set: async (req: Request, res: Response) => {
    try {
      const { memberId, category, granted } = req.body;
      const consent = await consentUseCases.set(
        req.params.groupId as string,
        req.params.personId as string,
        memberId,
        category,
        granted,
        { id: req.user!.id, role: req.membership!.role },
      );
      res.status(200).json({ message: "Permiso actualizado", consent });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "INVALID-MEMBER") {
          return res.status(400).json({ message: "Integrante inválido" });
        }
        if (error.message === "MEMBER-NOT-FOUND") {
          return res.status(404).json({
            message: "Integrante no encontrado en el grupo",
          });
        }
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo actualizar el permiso" });
    }
  },

  history: async (req: Request, res: Response) => {
    try {
      const history = await consentUseCases.history(
        req.params.groupId as string,
        req.params.personId as string,
      );
      res.status(200).json(history);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudo obtener el historial" });
    }
  },

  // Si el middleware authorize dejó pasar el pedido, el acceso está permitido
  check: (_req: Request, res: Response) => {
    res.status(200).json({ allowed: true });
  },
};

export { consentControllers };
