import { Types } from "mongoose";
import { intakeServices } from "../Services/Intake.Service";
import { treatmentServices } from "../Services/Treatment.Service";
import { scheduleChanged } from "../Utils/schedule";

type TreatmentData = {
  name: string;
  dose: string;
  instructions: string;
  times?: string[];
  days?: number[];
  startDate: Date;
  endDate?: Date;
};

const checkDates = (startDate: Date, endDate?: Date) => {
  if (endDate && endDate < startDate) throw new Error("INVALID-DATES");
};

const treatmentUseCases = {
  create: async (personId: string, actorId: string, data: TreatmentData) => {
    checkDates(data.startDate, data.endDate);
    return await treatmentServices.create({
      ...data,
      times: data.times ?? [],
      days: data.days ?? [],
      person: new Types.ObjectId(personId),
      createdBy: new Types.ObjectId(actorId),
    });
  },
  list: async (personId: string) => {
    return await treatmentServices.listByPerson(personId);
  },
  update: async (
    id: string,
    personId: string,
    actorId: string,
    data: Partial<TreatmentData>,
  ) => {
    const current = await treatmentServices.findOne(id, personId);
    if (!current) return null;

    checkDates(data.startDate ?? current.startDate, data.endDate ?? current.endDate);
    const changes = Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== undefined),
    );

    const changed = scheduleChanged(current, data);
    const updated = await treatmentServices.update(id, personId, {
      ...changes,
      ...(changed && { scheduleChangedAt: new Date() }),
      updatedBy: new Types.ObjectId(actorId),
    });
    if (changed) await intakeServices.removeFuturePending(id);
    return updated;
  },
  remove: async (id: string, personId: string) => {
    const finished = await treatmentServices.finish(id, personId);
    if (finished) await intakeServices.removeFuturePending(id);
    return finished;
  },
};

export { treatmentUseCases };