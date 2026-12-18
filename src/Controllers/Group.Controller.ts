import { Request, Response } from "express";
import { groupUseCases } from "../UseCases/Group.UseCase";

const groupControllers = {
  create: async (req: Request, res: Response) => {
    try {
      // Solo se toma el nombre: el cliente no puede mandar createdBy ni isAdmin
      const group = await groupUseCases.create(req.body.name, req.user!.id);
      res.status(201).json({
        message: "Grupo creado con exito",
        group,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "USER-NOT-FOUND") {
          return res.status(404).json({ message: "Usuario no encontrado" });
        }
        if (error.message === "USER-NOT-ALLOWED") {
          return res.status(403).json({
            message: "Solo cuidadores y familiares pueden crear grupos",
          });
        }
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo crear el grupo" });
    }
  },

  listMine: async (req: Request, res: Response) => {
    try {
      const groups = await groupUseCases.listMine(req.user!.id);
      res.status(200).json(groups);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudieron obtener los grupos" });
    }
  },

  rename: async (req: Request, res: Response) => {
    try {
      const group = await groupUseCases.rename(
        req.params.groupId as string,
        req.body.name,
      );
      res.status(200).json({ message: "Grupo actualizado", group });
    } catch (error) {
      if (error instanceof Error && error.message === "GROUP-NOT-FOUND") {
        return res.status(404).json({ message: "Grupo no encontrado" });
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo actualizar el grupo" });
    }
  },
};

export { groupControllers };