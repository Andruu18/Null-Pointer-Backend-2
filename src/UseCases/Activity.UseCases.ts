import {
  ACTIVITY_STATUS,
  ActivityException,
  RECURRENCE,
} from "../Models/Activity.Model";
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
      if (activity.cancelledAt && (step === 0 || date >= activity.cancelledAt)) return [];
      if (activity.replacedAt && new Date(time) >= activity.replacedAt) return [];
      const completion = activity.completions.find(
        (c) => c.originalDate.getTime() === time,
      );

      return [{
        activityId: activity.id as string,
        originalDate: new Date(time),
        title: change?.title ?? activity.title,
        place: change?.place ?? activity.place,
        date,
        status: completion ? ACTIVITY_STATUS.COMPLETED : ACTIVITY_STATUS.PENDING,
        completedAt: completion?.completedAt,
      }];
    });
  });

  return occurrences.sort((a, b) => a.date.getTime() - b.date.getTime());
};

type ActivityData = {
  title: string;
  date: Date;
  description?: string;
  place?: string;
  notes?: string;
  reminderMinutes?: number;
  recurrence?: RECURRENCE;
};

const activityUseCases = {
  create: async (userId: string, data: ActivityData, authorId: string = userId) => {
    return await activityServices.create({
      ...data,
      recurrence: data.recurrence ?? RECURRENCE.NONE,
      userId: new Types.ObjectId(userId),
      exceptions: [],
      completions: [],
      createdBy: new Types.ObjectId(authorId),
    });
  },
  list: async (userId: string) => {
    const activities = await activityServices.listByPerson(userId);
    return activities.map((activity) => {
      const done =
        activity.recurrence === RECURRENCE.NONE && activity.completions.length > 0;
      const status = activity.cancelledAt
        ? ACTIVITY_STATUS.CANCELLED
        : done
          ? ACTIVITY_STATUS.COMPLETED
          : ACTIVITY_STATUS.PENDING;
      return { ...activity.toObject(), status };
    });
  },
  update: async (
    userId: string,
    id: string,
    authorId: string,
    data: Partial<ActivityData>,
  ) => {
    const current = await activityServices.findActive(id, userId);
    if (!current) return null;

    // Los campos que no vinieron no se tocan
    const changes: Partial<ActivityData> = Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== undefined),
    );
    const updatedBy = new Types.ObjectId(authorId);
    const now = new Date();
    if (current.recurrence === RECURRENCE.NONE || current.date > now) {
      return await activityServices.update(id, userId, { ...changes, updatedBy });
    }
    const recurrence = changes.recurrence ?? current.recurrence;
    const step = STEPS[recurrence];
    let date = changes.date ?? current.date;
    if (step > 0 && date < now) {
      const jumps = Math.ceil((now.getTime() - date.getTime()) / step);
      date = new Date(date.getTime() + jumps * step);
    }

    const next = await activityServices.create({
      title: changes.title ?? current.title,
      description: changes.description ?? current.description,
      place: changes.place ?? current.place,
      notes: changes.notes ?? current.notes,
      reminderMinutes: changes.reminderMinutes ?? current.reminderMinutes,
      date,
      recurrence,
      userId: current.userId,
      createdBy: current.createdBy,
      updatedBy,
      exceptions: [],
      completions: [],
    });
    await activityServices.update(id, userId, { replacedAt: now, updatedBy });
    return next;
  },
  editOccurrence: async (
    userId: string,
    id: string,
    change: ActivityException,
  ) => {
    const current = await activityServices.findActive(id, userId);
    if (!current) return null;

    const step = STEPS[current.recurrence];
    const offset = change.originalDate.getTime() - current.date.getTime();
    const belongs = step === 0 ? offset === 0 : offset >= 0 && offset % step === 0;
    if (!belongs) throw new Error("OCCURRENCE-NOT-FOUND");

    const previous = current.exceptions.find(
      (e) => e.originalDate.getTime() === change.originalDate.getTime(),
    );
    return await activityServices.updateOccurrence(id, userId, {
      originalDate: change.originalDate,
      title: change.title ?? previous?.title,
      date: change.date ?? previous?.date,
      place: change.place ?? previous?.place,
      cancelled: change.cancelled ?? previous?.cancelled ?? false,
    });
  },
  cancel: async (userId: string, id: string, authorId: string) => {
    return await activityServices.update(id, userId, {
      cancelledAt: new Date(),
      updatedBy: new Types.ObjectId(authorId),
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
  complete: async (userId: string, id: string, originalDate: Date) => {
    const today = await activityUseCases.getDay(userId);
    const occurrence = today.find(
      (o) =>
        o.activityId === id &&
        o.originalDate.getTime() === originalDate.getTime(),
    );
    if (!occurrence) throw new Error("ACTIVITY-NOT-FOUND");
    const completedAt = new Date();
    const updated = await activityServices.complete(id, userId, {
      originalDate,
      completedBy: new Types.ObjectId(userId),
      completedAt,
    });
    if (!updated) throw new Error("ACTIVITY-ALREADY-COMPLETED");

    return { ...occurrence, status: ACTIVITY_STATUS.COMPLETED, completedAt };
  },
  getDay: async (userId: string) => {
    const today = startOfToday();
    return await getBetween(userId, today, new Date(today.getTime() + DAY));
  },
  getUpcoming: async (userId: string) => {
    const tomorrow = new Date(startOfToday().getTime() + DAY);
    return await getBetween(userId, tomorrow, new Date(tomorrow.getTime() + 7 * DAY));
  },
    getRange: async (userId: string, from: Date, to: Date) => {
    return await getBetween(userId, from, to);
  },
};

export { activityUseCases };