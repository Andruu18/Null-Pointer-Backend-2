import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { HydratedDocument, isValidObjectId } from "mongoose";
import { User } from "../Models/User.Model";
import { cloudinaryServices } from "../Services/Cloudinary.Service";
import { userServices } from "../Services/User.Service";
dotenv.config();

// El token lleva el nombre y el correo: se genera al entrar y al editar el perfil
const createToken = (user: HydratedDocument<User>) =>
  jwt.sign(
    {
      id: user._id,
      name: user.name,
      lastname: user.lastname,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_KEY as string,
    { expiresIn: "1h" },
  );

// Datos que se pueden mostrar: nunca incluye la contraseña
const toPublicUser = (user: HydratedDocument<User>) => ({
  _id: user._id,
  name: user.name,
  lastname: user.lastname,
  email: user.email,
  phone: user.phone,
  role: user.role,
});

const UserUseCases = {
  create: async (user: User) => {
    const email = user.email.toLowerCase();
    const userExists = await userServices.findByEmail(email);
    if (userExists) {
      throw new Error("USER-ALREADY-EXISTS");
    }
    const passwordHashed = await bcrypt.hash(user.password, 10);
    await userServices.create({ ...user, email, password: passwordHashed });
  },

  checkCredentials: async (
    userCredentials: Pick<User, "email" | "password">,
  ) => {
    const userExists = await userServices.findByEmail(
      userCredentials.email.toLowerCase(),
    );
    // Mismo error si no existe o si la clave es incorrecta
    if (!userExists) {
      throw new Error("INVALID-CREDENTIALS");
    }
    const checkPassword = await bcrypt.compare(
      userCredentials.password,
      userExists.password,
    );
    if (!checkPassword) {
      throw new Error("INVALID-CREDENTIALS");
    }

    return {
      token: createToken(userExists),
      user: toPublicUser(userExists),
    };
  },

  getProfile: async (id: string) => {
    if (!isValidObjectId(id)) throw new Error("USER-NOT-FOUND");
    const user = await userServices.findById(id);
    if (!user) throw new Error("USER-NOT-FOUND");
    return user;
  },

  updateProfile: async (
    id: string,
    data: Pick<User, "name" | "lastname" | "email" | "phone">,
  ) => {
    const email = data.email.toLowerCase();
    const sameEmail = await userServices.findByEmail(email);
    if (sameEmail && String(sameEmail._id) !== id) {
      throw new Error("USER-ALREADY-EXISTS");
    }

    const user = await userServices.update(id, { ...data, email });
    if (!user) throw new Error("USER-NOT-FOUND");
    return { user: toPublicUser(user), token: createToken(user) };
  },

  setAvatar: async (id: string, image: string) => {
    const avatar = await cloudinaryServices.uploadAvatar(id, image);
    await userServices.setAvatar(id, avatar);
    return avatar;
  },

  removeAvatar: async (id: string) => {
    await cloudinaryServices.deleteAvatar(id);
    await userServices.removeAvatar(id);
  },
};

export { UserUseCases };