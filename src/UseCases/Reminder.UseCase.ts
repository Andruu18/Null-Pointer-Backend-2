import { ACTIVITY_STATUS } from "../Models/Activity.Model";
import { reminderServices } from "../Services/Reminder.Service";
import { activityUseCases } from "./Activity.UseCases";
import { pushUseCases } from "./Push.useCases";

const MINUTE = 60 * 1000;

const formatWhen = (date: Date) =>
  date.toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    day: "numeric",
    month: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

const sendActivityReminders = async () => {
  const activities = await reminderServices.listWithReminder();
  const minutesById = new Map(
    activities.map((a) => [a.id as string, a.reminderMinutes ?? 60]),
  );
  const users = new Set(activities.map((a) => a.userId.toString()));
  const now = Date.now();

  for (const userId of users) {
    const occurrences = [
      ...(await activityUseCases.getDay(userId)),
      ...(await activityUseCases.getUpcoming(userId)),
    ];

    for (const item of occurrences) {
      const minutes = minutesById.get(item.activityId);
      const start = item.date.getTime();
      if (!minutes || start <= now || start - minutes * MINUTE > now) continue;
      if (item.status !== ACTIVITY_STATUS.PENDING) continue;
      if (!(await reminderServices.claim(item.activityId, item.originalDate))) continue;
      await pushUseCases
        .notifyUser(userId, {
          title: "Recordatorio",
          body: `Tenés una actividad agendada: ${formatWhen(item.date)}.`,
          url: "/",
        })
        .catch((error) => console.log("No se pudo enviar el recordatorio", error));
    }
  }
};

export { sendActivityReminders };