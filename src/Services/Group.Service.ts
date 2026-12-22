import { Group, GroupModel } from "../Models/Group.Model";

const groupServices = {
  create: async (group: Group) => {
    return await GroupModel.create(group);
  },
  deleteById: async (id: string) => {
    await GroupModel.findByIdAndDelete(id);
  },
  findById: async (id: string) => {
    return await GroupModel.findById(id);
  },
    updateName: async (id: string, name: string, updatedBy: string) => {
    return await GroupModel.findByIdAndUpdate(
      id,
      { name, updatedBy },
      { returnDocument: "after", runValidators: true },
    );
  },
};

export { groupServices };