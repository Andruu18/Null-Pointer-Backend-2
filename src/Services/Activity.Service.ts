import { ActivityModel, Activity, ActivityException } from "../Models/Activity.Model";

const activityServices = {
  create: async (activity: Activity) => {
    return await ActivityModel.create(activity);
  },
  updateOccurrence: async (id: string, userId: string, change: ActivityException) => {
    const activity = await ActivityModel.findOne({ _id: id, userId });
    if (!activity) return null;

    activity.exceptions = activity.exceptions.filter(
      (e) => e.originalDate.getTime() !== change.originalDate.getTime(),
    );
    activity.exceptions.push(change);
    return await activity.save();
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