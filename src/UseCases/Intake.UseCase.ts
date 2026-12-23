import { intakeServices } from "../Services/Intake.Service";
import { treatmentServices } from "../Services/Treatment.Service";

const ARG_OFFSET = 3 * 60 * 60 * 1000;

const getTodayKey = () =>
  new Date(Date.now() - ARG_OFFSET).toISOString().slice(0, 10);

const toScheduledAt = (dayKey: string, time: string) =>
  new Date(`${dayKey}T${time}:00-03:00`);
const appliesOn = (days: number[], dayKey: string) =>
  days.length === 0 || days.includes(new Date(dayKey).getUTCDay());

const intakeUseCases = {
  listToday: async (personId: string) => {
    const todayKey = getTodayKey();
    const today = new Date(todayKey);
    const treatments = await treatmentServices.listByPerson(personId);
    const active = treatments.filter(
      (t) =>
        !t.finishedAt &&
        t.startDate <= today &&
        (!t.endDate || t.endDate >= today) &&
        appliesOn(t.days, todayKey),
    );

    const intakes = await Promise.all(
      active.flatMap((t) =>
        t.times.map(async (time) => {
          const scheduledAt = toScheduledAt(todayKey, time);
          const isOld = t.scheduleChangedAt && scheduledAt < t.scheduleChangedAt;
          const intake = isOld
            ? await intakeServices.findOne(t._id, scheduledAt)
            : await intakeServices.findOrCreate(t._id, t.person, scheduledAt);
          if (!intake) return [];
          return {
            _id: intake._id,
            treatment: t._id,
            name: t.name,
            dose: t.dose,
            scheduledAt,
            status: intake.status,
            confirmedAt: intake.confirmedAt,
            confirmedBy: intake.confirmedBy,
            snoozedUntil: intake.snoozedUntil,
          };
        }),
      ),
    );

    return intakes.flat().sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
  },
  confirm: async (id: string, personId: string) => {
    return await intakeServices.confirm(id, personId);
  },
  confirmByCompanion: async (id: string, personId: string, companionId: string) => {
    return await intakeServices.confirmByCompanion(id, personId, companionId);
  },
  postpone: async (id: string, personId: string, minutes: number) => {
    const intake = await intakeServices.findOpen(id, personId);
    if (!intake) return null;
    const from = Math.max(Date.now(), intake.scheduledAt.getTime());
    return await intakeServices.postpone(id, personId, new Date(from + minutes * 60 * 1000));
  },
  skip: async (id: string, personId: string) => {
    return await intakeServices.skip(id, personId);
  },
  processOverdue: async () => {
    const todayKey = getTodayKey();
    const treatments = await treatmentServices.listActive(new Date(todayKey));
    for (const t of treatments) {
      if (!appliesOn(t.days, todayKey)) continue;
      for (const time of t.times) {
        const scheduledAt = toScheduledAt(todayKey, time);
        if (scheduledAt < (t.scheduleChangedAt ?? t._id.getTimestamp())) continue;
        await intakeServices.findOrCreate(t._id, t.person, scheduledAt);
      }
    }
    const margin = Number(process.env.OVERDUE_MARGIN_MINUTES) || 30;
    await intakeServices.markOverdue(new Date(Date.now() - margin * 60 * 1000));
  },
};

export { intakeUseCases };