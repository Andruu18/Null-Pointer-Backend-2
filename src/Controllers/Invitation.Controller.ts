import { Request, Response } from "express";
import { invitationUseCases } from "../UseCases/Invitation.UseCase";

const invitationControllers = {
  create: async (req: Request, res: Response) => {
    try {
      const invitation = await invitationUseCases.create(req.params.groupId as string, {
        id: req.user!.id,
        role: req.membership!.role,
      });
      res.status(201).json({ message: "Invitación creada", invitation });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudo crear la invitación" });
    }
  },

  list: async (req: Request, res: Response) => {
    try {
      const invitations = await invitationUseCases.list(req.params.groupId as string);
      res.status(200).json(invitations);
    } catch (error) {
      console.log(error);
      res.status(500).json({
        message: "No se pudieron obtener las invitaciones",
      });
    }
  },

  preview: async (req: Request, res: Response) => {
    try {
      const invitation = await invitationUseCases.preview(req.params.code as string);
      res.status(200).json(invitation);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "INVITATION-NOT-FOUND") {
          return res.status(404).json({
            message: "El código de invitación no existe",
          });
        }
        if (error.message === "INVITATION-EXPIRED") {
          return res.status(410).json({
            message: "El código de invitación venció",
          });
        }
        if (error.message === "INVITATION-USED") {
          return res.status(410).json({
            message: "El código de invitación ya fue usado",
          });
        }
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo consultar la invitación" });
    }
  },

  accept: async (req: Request, res: Response) => {
    try {
      const result = await invitationUseCases.accept(req.params.code as string, req.user!.id);
      res.status(200).json({ message: "Te uniste al grupo", ...result });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "INVITATION-NOT-FOUND") {
          return res.status(404).json({
            message: "El código de invitación no existe",
          });
        }
        if (error.message === "INVITATION-EXPIRED") {
          return res.status(410).json({
            message: "El código de invitación venció",
          });
        }
        if (error.message === "INVITATION-USED") {
          return res.status(410).json({
            message: "El código de invitación ya fue usado",
          });
        }
        if (error.message === "ALREADY-MEMBER") {
          return res.status(409).json({ message: "Ya pertenecés a este grupo" });
        }
        if (error.message === "USER-NOT-FOUND") {
          return res.status(404).json({ message: "Usuario no encontrado" });
        }
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo aceptar la invitación" });
    }
  },

  reject: async (req: Request, res: Response) => {
    try {
      await invitationUseCases.reject(req.params.code as string, req.user!.id);
      res.status(200).json({ message: "Invitación rechazada" });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "INVITATION-NOT-FOUND") {
          return res.status(404).json({
            message: "El código de invitación no existe",
          });
        }
        if (error.message === "INVITATION-EXPIRED") {
          return res.status(410).json({
            message: "El código de invitación venció",
          });
        }
        if (error.message === "INVITATION-USED") {
          return res.status(410).json({
            message: "El código de invitación ya fue usado",
          });
        }
        if (error.message === "USER-NOT-FOUND") {
          return res.status(404).json({ message: "Usuario no encontrado" });
        }
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo rechazar la invitación" });
    }
  },
};

export { invitationControllers };