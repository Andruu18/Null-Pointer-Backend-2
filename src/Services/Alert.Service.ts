import { Alert, ALERT_STATUS, AlertModel } from "../Models/Alert.Model";

const NAME = "name lastname";

const PEOPLE = [
  { path: "person", select: NAME },
  { path: "recipients", select: NAME },
  { path: "acknowledgedBy", select: NAME },
  { path: "resolvedBy", select: NAME },
];

const alertServices = {
  create: async (data: Omit<Alert, "status" | "createdAt">) => {
    return await AlertModel.create(data);
  },
  findById: async (id: string) => {
    return await AlertModel.findById(id);
  },

  findRecent: async (person: string, group: string, since: Date) => {
    return await AlertModel.findOne({
      person,
      group,
      status: { $ne: ALERT_STATUS.RESOLVED },
      createdAt: { $gte: since },
    });
  },

  listForUser: async (user: string, limit: number) => {
    return await AlertModel.find({ $or: [{ person: user }, { recipients: user }] })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select("-location")
      .populate(PEOPLE);
  },

  changeStatus: async (id: string, from: ALERT_STATUS, changes: Partial<Alert>) => {
    return await AlertModel.findOneAndUpdate(
      { _id: id, status: from },
      { $set: changes },
      { returnDocument: "after" },
    );
  },
};

export { alertServices };