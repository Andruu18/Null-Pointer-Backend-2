import { UserModel, UserUpdateInput } from "../Models/user.models";

export const getProfile = async (userId: string) => {
  const user = await UserModel.findById(userId).select("-password");
  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }
  return user;
}; 

export const updateProfile = async (userId: string, data: UserUpdateInput) => {
  const updateData: UserUpdateInput = {};

  if (data.name !== undefined) {
    updateData.name = data.name;
  }
  if (data.lastname !== undefined) {
    updateData.lastname = data.lastname;
  }
  if (data.email !== undefined) {
    updateData.email = data.email;
  }

  const user = await UserModel.findByIdAndUpdate(
    userId,
    { $set: updateData },
    { new: true, runValidators: true }
  ).select("-password");

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  return user;
};