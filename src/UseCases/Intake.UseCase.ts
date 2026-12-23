import { intakeServices } from "../Services/Intake.Service";
import { treatmentServices } from "../Services/Treatment.Service";

const ARG_OFFSET = 3 * 60 * 60 * 1000;

const intakeUseCases = {
  listToday: async (personId: string) => {
    const todayKey = new Date(Date.now() - ARG_OFFSET).toISOString().slice(0, 10);
    const today = new Date(todayKey);
    const treatments = await treatmentServices.listByPerson(personId);
    const active = treatments.filter(
      (t) => t.startDate <= today && (!t.endDate || t.endDate >= today),
    );

    const intakes = await Promise.all(
      active.flatMap((t) =>
        t.times.map(async (time) => {
          const scheduledAt = new Date(`${todayKey}T${time}:00-03:00`);
          const intake = await intakeServices.findOrCreate(t._id, t.person, scheduledAt);
          return {
            _id: intake!._id,
            name: t.name,
            dose: t.dose,
            scheduledAt,
            status: intake!.status,
            confirmedAt: intake!.confirmedAt,
          };
        }),
      ),
    );

    return intakes.sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
  },
  confirm: async (id: string, personId: string) => {
    return await intakeServices.confirm(id, personId);
  },
};

export { intakeUseCases };