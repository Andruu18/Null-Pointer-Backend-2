import { notificationServices } from "../Services/Notification.Service";

const LIMIT = 20; 

const notificationUseCases = {
  list: async (userId: string) => {
    const [notifications, unread] = await Promise.all([
      notificationServices.listByUser(userId, LIMIT),
      notificationServices.countUnread(userId),
    ]);
    return { notifications, unread };
  },

  markAllRead: async (userId: string) => {
    await notificationServices.markAllRead(userId);
  },
};

export { notificationUseCases };