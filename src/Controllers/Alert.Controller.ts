import { Request, Response } from "express";
import { alertUseCases } from "../UseCases/Alert.UseCase";

const ERRORS: Record<string, { status: number; message: string }> = {
  "GROUP-NOT-ALLOWED": { status: 403, message: "No podés pedir ayuda en este grupo" },
  "ALERT-NOT-FOUND": { status: 404, message: "Alerta no encontrada" },
  "INVALID-TRANSITION": {
    status: 409,
    message: "El estado de esta alerta ya cambió",
  },
};

const handleError = (res: Response, error: unknown, message: string) => {
  const known = error instanceof Error ? ERRORS[error.message] : undefined;
  if (known) return res.status(known.status).json({ message: known.message });
  console.log(error);
  return res.status(500).json({ message });
};

const alertControllers = {
  createSos: async (req: Request, res: Response) => {
    try {
      const { groupId, location } = req.body;
      const result = await alertUseCases.createSos(
        req.user!.id,
        groupId,
        location ? { lat: location.lat, lng: location.lng } : undefined,
      );
      res.status(201).json({ message: "Pedido de ayuda registrado", ...result });
    } catch (error) {
      handleError(res, error, "No se pudo registrar el pedido de ayuda");
    }
  },

  list: async (req: Request, res: Response) => {
    try {
      res.status(200).json(await alertUseCases.list(req.user!.id));
    } catch (error) {
      handleError(res, error, "No se pudieron obtener las alertas");
    }
  },

  acknowledge: async (req: Request, res: Response) => {
    try {
      await alertUseCases.acknowledge(req.params.id as string, req.user!.id);
      res.status(200).json({ message: "Avisamos que estás yendo" });
    } catch (error) {
      handleError(res, error, "No se pudo actualizar la alerta");
    }
  },

  resolve: async (req: Request, res: Response) => {
    try {
      await alertUseCases.resolve(req.params.id as string, req.user!.id);
      res.status(200).json({ message: "Alerta resuelta" });
    } catch (error) {
      handleError(res, error, "No se pudo actualizar la alerta");
    }
  },
};

export { alertControllers };