import { RECURRENCE } from "../Models/Activity.Model";
import { activityServices } from "../Services/Activity.Service";
import { Types } from "mongoose";

const DAY = 24 * 60 * 60 * 1000;
const ARG_OFFSET = 3 * 60 * 60 * 1000;
const STEPS = {
  [RECURRENCE.NONE]: 0,
  [RECURRENCE.DAILY]: DAY,
  [RECURRENCE.WEEKLY]: 7 * DAY,
};

const startOfToday = () =>
  new Date(Math.floor((Date.now() - ARG_OFFSET) / DAY) * DAY + ARG_OFFSET);

const getBetween = async (userId: string, from: Date, to: Date) => {
  const activities = await activityServices.findByUser(userId, to);

  const occurrences = activities.flatMap((activity) => {
    const step = STEPS[activity.recurrence];
    const start = activity.date.getTime();
    const times = new Set(activity.exceptions.map((e) => e.originalDate.getTime()));

    if (step === 0) {
      times.add(start);
    } else {
      const skipped = Math.max(0, Math.ceil((from.getTime() - start) / step));
      for (let t = start + skipped * step; t < to.getTime(); t += step) {
        times.add(t);
      }
    }

    return [...times].flatMap((time) => {
      const change = activity.exceptions.find((e) => e.originalDate.getTime() === time);
      const date = change?.date ?? new Date(time);
      if (change?.cancelled || date < from || date >= to) return [];

      return [{
        activityId: activity.id as string,
        originalDate: new Date(time),
        title: change?.title ?? activity.title,
        place: change?.place ?? activity.place,
        date,
      }];
    });
  });

  return occurrences.sort((a, b) => a.date.getTime() - b.date.getTime());
};

const activityUseCases = {
  create: async (
    userId: string,
    data: { title: string; date: Date; place?: string; recurrence?: RECURRENCE },
  ) => {
    return await activityServices.create({
      ...data,
      recurrence: data.recurrence ?? RECURRENCE.NONE,
      userId: new Types.ObjectId(userId),
      exceptions: [],
    });
  },
  updateOccurrence: async (
    userId: string,
    id: string,
    change: {
      originalDate: Date;
      title?: string;
      date?: Date;
      place?: string;
      cancelled?: boolean;
    },
  ) => {
    return await activityServices.updateOccurrence(id, userId, change);
  },
  getDay: async (userId: string) => {
    const today = startOfToday();
    return await getBetween(userId, today, new Date(today.getTime() + DAY));
  },
  getUpcoming: async (userId: string) => {
    const tomorrow = new Date(startOfToday().getTime() + DAY);
    return await getBetween(userId, tomorrow, new Date(tomorrow.getTime() + 7 * DAY));
  },
};

export { activityUseCases };