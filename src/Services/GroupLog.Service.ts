import { GroupLog,GroupLogModel } from "../Models/GroupLog";

const groupLogServices = {
  create: async (log: GroupLog) => {
    await GroupLogModel.create(log);
  },
  // Del más nuevo al más viejo. "before" sirve para el botón "Ver más"
  listByGroup: async (group: string, limit: number, before?: Date) => {
    return await GroupLogModel.find({
      group,
      ...(before ? { createdAt: { $lt: before } } : {}),
    })
      .populate("performedBy", "name lastname")
      .populate("target", "name lastname")
      .sort({ createdAt: -1 })
      .limit(limit);
  },
  deleteByGroup: async (group: string) => {
    await GroupLogModel.deleteMany({ group });
  },
};

export { groupLogServices };