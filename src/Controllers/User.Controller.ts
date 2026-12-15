import { Request, Response } from "express";
import { UserUseCases } from "../UseCases/User.UseCases";

const userControllers = {
  create: async (req: Request, res: Response) => {
    try {
      // Campos explícitos, sin ...req.body
      const { name, lastname, email, phone, password, role } = req.body;
      await UserUseCases.create({ name, lastname, email, phone, password, role });
      res.status(201).json({ message: "Usuario creado con exito!" });
    } catch (error) {
      if (error instanceof Error && error.message === "USER-ALREADY-EXISTS") {
        return res.status(409).json({ message: "El correo ya está registrado" });
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo crear la cuenta" });
    }
  },

  checkCredentials: async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      const result = await UserUseCases.checkCredentials({ email, password });
      res.status(200).json({
        message: "Usuario logueado correctamente",
        ...result,
      });
    } catch (error) {
      if (error instanceof Error && error.message === "INVALID-CREDENTIALS") {
        return res
          .status(401)
          .json({ message: "Correo o contraseña incorrectos" });
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo iniciar sesión" });
    }
  },

  getProfile: async (req: Request, res: Response) => {
    try {
      const user = await UserUseCases.getProfile(req.user!.id);
      res.status(200).json(user);
    } catch (error) {
      if (error instanceof Error && error.message === "USER-NOT-FOUND") {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo obtener el perfil" });
    }
  },
};

export { userControllers };