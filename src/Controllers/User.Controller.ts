import { Request, Response } from "express";
import { UserUseCases } from "../UseCases/User.UseCases";

const handleAvatarError = (res: Response, error: unknown, message: string) => {
  if (error instanceof Error && error.message === "CLOUDINARY-NOT-CONFIGURED") {
    return res.status(503).json({ message: "Las fotos no están configuradas" });
  }
  console.log(error);
  return res.status(500).json({ message });
};

const userControllers = {
  create: async (req: Request, res: Response) => {
    try {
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

  // Cada persona edita solo su perfil: el id sale del token. El rol y la contraseña no se cambian acá
  updateProfile: async (req: Request, res: Response) => {
    try {
      const { name, lastname, email, phone } = req.body;
      const result = await UserUseCases.updateProfile(req.user!.id, {
        name,
        lastname,
        email,
        phone,
      });
      res.status(200).json({ message: "Perfil actualizado", ...result });
    } catch (error) {
      if (error instanceof Error && error.message === "USER-ALREADY-EXISTS") {
        return res.status(409).json({ message: "Ese correo ya lo usa otra cuenta" });
      }
      if (error instanceof Error && error.message === "USER-NOT-FOUND") {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo actualizar el perfil" });
    }
  },

  setAvatar: async (req: Request, res: Response) => {
    try {
      const avatar = await UserUseCases.setAvatar(req.user!.id, req.body.avatar);
      res.status(200).json({ message: "Foto actualizada", avatar });
    } catch (error) {
      handleAvatarError(res, error, "No se pudo guardar la foto");
    }
  },

  removeAvatar: async (req: Request, res: Response) => {
    try {
      await UserUseCases.removeAvatar(req.user!.id);
      res.status(200).json({ message: "Foto eliminada" });
    } catch (error) {
      handleAvatarError(res, error, "No se pudo quitar la foto");
    }
  },
};

export { userControllers };