import { HydratedDocument } from "mongoose";
import { UserModel,User } from "../Models/User.Model";

const userServices = {
  create: async (user: User) => {
    await UserModel.create(user);
  },
  findByEmail: async (
    email: string,
  ): Promise<HydratedDocument<User> | null> => {
    return await UserModel.findOne({ email });
  },
  findById: async (id: string) => {
    return await UserModel.findById(id).select("-password");
  },
};

export { userServices };