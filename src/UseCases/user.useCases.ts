import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { isValidObjectId } from "mongoose";
import { User } from "../Models/User.Model";
import { userServices } from "../Services/User.Service";
dotenv.config();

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

    const token = jwt.sign(
      {
        id: userExists._id,
        name: userExists.name,
        lastname: userExists.lastname,
        email: userExists.email,
        role: userExists.role,
      },
      process.env.JWT_KEY as string,
      { expiresIn: "1h" },
    );

    return {
      token,
      user: {
        _id: userExists._id,
        name: userExists.name,
        lastname: userExists.lastname,
        email: userExists.email,
        phone: userExists.phone,
        role: userExists.role,
      },
    };
  },

  getProfile: async (id: string) => {
    if (!isValidObjectId(id)) throw new Error("USER-NOT-FOUND");
    const user = await userServices.findById(id);
    if (!user) throw new Error("USER-NOT-FOUND");
    return user;
  },
};

export { UserUseCases };