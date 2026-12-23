import { Request, Response } from "express";
import { pushUseCases } from "../UseCases/Push.useCases";

const handleError = (res: Response, error: unknown, message: string) => {
  if (error instanceof Error && error.message === "PUSH-NOT-CONFIGURED") {
    return res.status(503).json({ message: "Las notificaciones no están configuradas" });
  }
  console.log(error);
  return res.status(500).json({ message });
};

const pushControllers = {
  getPublicKey: (_req: Request, res: Response) => {
    try {
      res.status(200).json({ publicKey: pushUseCases.getPublicKey() });
    } catch (error) {
      handleError(res, error, "No se pudo obtener la clave");
    }
  },

  subscribe: async (req: Request, res: Response) => {
    try {
      const { endpoint, keys } = req.body;
      await pushUseCases.subscribe(req.user!.id, {
        endpoint,
        keys: { p256dh: keys.p256dh, auth: keys.auth },
      });
      res.status(201).json({ message: "Notificaciones activadas" });
    } catch (error) {
      handleError(res, error, "No se pudieron activar las notificaciones");
    }
  },

  unsubscribe: async (req: Request, res: Response) => {
    try {
      await pushUseCases.unsubscribe(req.user!.id, req.body.endpoint);
      res.status(200).json({ message: "Notificaciones desactivadas" });
    } catch (error) {
      handleError(res, error, "No se pudieron desactivar las notificaciones");
    }
  },

  // Envía una prueba solo a los dispositivos de quien la pide
  sendTest: async (req: Request, res: Response) => {
    try {
      const result = await pushUseCases.notifyUser(req.user!.id, {
        title: "Cerca",
        body: "Las notificaciones funcionan en este dispositivo.",
        url: "/perfil",
      });
      if (result.sent === 0) {
        return res.status(502).json({ message: "No se pudo enviar la notificación de prueba" });
      }
      res.status(200).json({ message: "Notificación enviada", ...result });
    } catch (error) {
      handleError(res, error, "No se pudo enviar la notificación");
    }
  },
};

export { pushControllers };