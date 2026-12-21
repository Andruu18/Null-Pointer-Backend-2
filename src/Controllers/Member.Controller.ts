import { Request, Response } from "express";
import { memberUseCases } from "../UseCases/Member.UseCase";

const memberControllers = {
  list: async (req: Request, res: Response) => {
    try {
      const members = await memberUseCases.list(req.params.groupId as string);
      res.status(200).json(members);
    } catch (error) {
      console.log(error);
      res
        .status(500)
        .json({ message: "No se pudieron obtener los integrantes" });
    }
  },

  listPeople: async (req: Request, res: Response) => {
    try {
      const people = await memberUseCases.listPeople(
        req.params.groupId as string,
      );
      res.status(200).json(people);
    } catch (error) {
      console.log(error);
      res.status(500).json({
        message: "No se pudieron obtener las personas del grupo",
      });
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const member = await memberUseCases.update(
        req.params.groupId as string,
        req.params.userId as string,
        req.body.isAdmin,
        { id: req.user!.id, role: req.membership!.role },
      );
      res.status(200).json({ message: "Integrante actualizado", member });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "CANNOT-DEMOTE-CREATOR") {
          return res.status(403).json({
            message:
              "No se le puede quitar el administrador a quien creó el grupo",
          });
        }
        if (error.message === "MEMBER-NOT-FOUND") {
          return res.status(404).json({
            message: "Integrante no encontrado en el grupo",
          });
        }
        if (error.message === "LAST-ADMIN") {
          return res.status(409).json({
            message: "El grupo debe conservar al menos un administrador",
          });
        }
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo actualizar al integrante" });
    }
  },

  revoke: async (req: Request, res: Response) => {
    try {
      await memberUseCases.revoke(
        req.params.groupId as string,
        req.params.userId as string,
        {
          id: req.user!.id,
          role: req.membership!.role,
        },
      );
      res.status(200).json({ message: "Acceso revocado" });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "CANNOT-REMOVE-CREATOR") {
          return res.status(403).json({
            message: "No se puede quitar a quien creó el grupo",
          });
        }
        if (error.message === "MEMBER-NOT-FOUND") {
          return res.status(404).json({
            message: "Integrante no encontrado en el grupo",
          });
        }
        if (error.message === "LAST-ADMIN") {
          return res.status(409).json({
            message: "El grupo debe conservar al menos un administrador",
          });
        }
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo revocar el acceso" });
    }
  },
};

export { memberControllers };
