import { Request, Response } from "express";
import { contactUseCases } from "../UseCases/Contact.UseCase";

const contactControllers = {
  list: async (req: Request, res: Response) => {
    try {
      const contacts = await contactUseCases.list(req.params.groupId as string, req.personId!);
      res.status(200).json(contacts);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudieron obtener tus contactos" });
    }
  },
};

export { contactControllers };