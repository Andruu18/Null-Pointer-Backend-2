import { HydratedDocument } from "mongoose";
import { User, UserModel } from "../Models/User.Model";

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
  update: async (
    id: string,
    data: Pick<User, "name" | "lastname" | "email" | "phone">,
  ) => {
    return await UserModel.findByIdAndUpdate(id, data, {
      returnDocument: "after",
      runValidators: true,
    });
  },
  setAvatar: async (id: string, avatar: string) => {
    await UserModel.updateOne({ _id: id }, { $set: { avatar } });
  },
  removeAvatar: async (id: string) => {
    await UserModel.updateOne({ _id: id }, { $unset: { avatar: "" } });
  },
};

export { userServices };