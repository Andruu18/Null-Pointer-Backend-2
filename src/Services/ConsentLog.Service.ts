import { ConsentLog, ConsentLogModel } from "../Models/ConsentLog.Model";

const consentLogServices = {
  create: async (log: ConsentLog) => {
    await ConsentLogModel.create(log);
  },
  createMany: async (logs: ConsentLog[]) => {
    await ConsentLogModel.insertMany(logs);
  },
  listByPerson: async (group: string, person: string) => {
    return await ConsentLogModel.find({ group, person })
      .populate("member", "name lastname")
      .populate("performedBy", "name lastname")
      .sort({ createdAt: -1 })
      .limit(200);
  },
  deleteByGroup: async (group: string) => {
    await ConsentLogModel.deleteMany({ group });
  },
};

export { consentLogServices };