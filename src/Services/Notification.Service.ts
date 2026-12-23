import { Notification, NotificationModel } from "../Models/Notification.Model";

const notificationServices = {
  create: async (user: string, data: Pick<Notification, "title" | "body" | "url">) => {
    await NotificationModel.create({ user, ...data });
  },
  listByUser: async (user: string, limit: number) => {
    return await NotificationModel.find({ user })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select("title body url readAt createdAt");
  },
  countUnread: async (user: string) => {
    return await NotificationModel.countDocuments({ user, readAt: null });
  },
  markAllRead: async (user: string) => {
    await NotificationModel.updateMany(
      { user, readAt: null },
      { $set: { readAt: new Date() } },
    );
  },
};

export { notificationServices };