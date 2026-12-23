import {
  ActivityModel,
  Activity,
  ActivityCompletion,
  ActivityException,
} from "../Models/Activity.Model";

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
  complete: async (id: string, userId: string, completion: ActivityCompletion) => {
    return await ActivityModel.findOneAndUpdate(
      {
        _id: id,
        userId,
        "completions.originalDate": { $ne: completion.originalDate },
      },
      { $push: { completions: completion } },
      { returnDocument: "after" },
    );
  },
  listByPerson: async (userId: string) => {
    return await ActivityModel.find({ userId, replacedAt: null })
      .sort({ date: 1 })
      .populate("createdBy updatedBy", "name lastname");
  },
  findActive: async (id: string, userId: string) => {
    return await ActivityModel.findOne({ _id: id, userId, cancelledAt: null, replacedAt: null });
  },
  update: async (id: string, userId: string, changes: Partial<Activity>) => {
    return await ActivityModel.findOneAndUpdate(
      { _id: id, userId, cancelledAt: null, replacedAt: null },
      { $set: changes },
      { returnDocument: "after", runValidators: true },
    );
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