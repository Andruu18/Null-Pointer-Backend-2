import { ActivityModel } from "../Models/Activity.Model";
import { ReminderModel } from "../Models/Reminder.Model";

const reminderServices = {
  listWithReminder: async () => {
    return await ActivityModel.find({
      cancelledAt: null,
      replacedAt: null,
      reminderMinutes: { $ne: 0 },
    }).select("userId reminderMinutes");
  },
  claim: async (activity: string, originalDate: Date) => {
    try {
      await ReminderModel.create({ activity, originalDate });
      return true;
    } catch (error) {
      if ((error as { code?: number }).code === 11000) return false;
      throw error;
    }
  },
};

export { reminderServices };