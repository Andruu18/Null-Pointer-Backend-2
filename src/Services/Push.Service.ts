import { PushSubscription, PushSubscriptionModel } from "../Models/PushSubscription.Model";

const pushServices = {

  save: async (user: string, data: Pick<PushSubscription, "endpoint" | "keys">) => {
    await PushSubscriptionModel.findOneAndUpdate(
      { endpoint: data.endpoint },
      { user, keys: data.keys },
      { upsert: true, runValidators: true },
    );
  },
  listByUser: async (user: string) => {
    return await PushSubscriptionModel.find({ user });
  },
  listUsersWithDevice: async (users: string[]) => {
    const rows = await PushSubscriptionModel.find({ user: { $in: users } }).select("user");
    return rows.map((row) => String(row.user));
  },
  removeOwn: async (user: string, endpoint: string) => {
    await PushSubscriptionModel.deleteOne({ user, endpoint });
  },
  removeByEndpoint: async (endpoint: string) => {
    await PushSubscriptionModel.deleteOne({ endpoint });
  },
};

export { pushServices };