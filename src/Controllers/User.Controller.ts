import { Request, Response } from "express";
<<<<<<< HEAD
import { getMe, updateMe } from "../UseCases/user.useCases";

const getErrorStatus = (message: string) => {
  if (message === "USER_NOT_FOUND") return 404;
  if (message === "INVALID_USER_ID" || message === "INVALID_FIELD" || message === "EMPTY_UPDATE") {
    return 400;
  }
  return 500;
};

export const getProfileController = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "UNAUTHORIZED" });
      return;
    }
    const user = await getMe(userId);
    res.status(200).json({ user });
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    const status = getErrorStatus(message);
    res.status(status).json({ message });
  }
};

export const updateProfileController = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "UNAUTHORIZED" });
      return;
    }
    const user = await updateMe(userId, req.body ?? {});
    res.status(200).json({ user });
  } catch (error) {
    const message = error instanceof Error ? error.message : "INTERNAL_ERROR";
    const status = getErrorStatus(message);
    res.status(status).json({ message });
  }
};
=======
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
>>>>>>> 834d6e5276a665c8e4ff0a9039f7b648b1b1f60b
