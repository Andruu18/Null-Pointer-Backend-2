import { ActivityModel, Activity } from "../Models/Activity.Model";

const activityServices = {
  create: async (activity: Activity) => {
    return await ActivityModel.create(activity);
  },
  findByUser: async (userId: string, until: Date) => {
    return await ActivityModel.find({
      userId,
      $or: [
        { date: { $lt: until } },
        { "exceptions.date": { $lt: until } },
      ],
    });
  },
};

export { activityServices };