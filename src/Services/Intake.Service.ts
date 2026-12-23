import { Types } from "mongoose";
import { INTAKE_STATUS, IntakeModel } from "../Models/Intake.Model";

const intakeServices = {
  findOrCreate: async (
    treatment: Types.ObjectId,
    person: Types.ObjectId,
    scheduledAt: Date,
  ) => {
    return await IntakeModel.findOneAndUpdate(
      { treatment, scheduledAt },
      { $setOnInsert: { person, status: INTAKE_STATUS.PENDING } },
      { upsert: true, returnDocument: "after" },
    );
  },
  confirm: async (id: string, person: string) => {
    return await IntakeModel.findOneAndUpdate(
      { _id: id, person, status: { $ne: INTAKE_STATUS.CONFIRMED } },
      {
        $set: {
          status: INTAKE_STATUS.CONFIRMED,
          confirmedAt: new Date(),
          confirmedBy: new Types.ObjectId(person),
        },
      },
      { returnDocument: "after" },
    );
  },
};

export { intakeServices };