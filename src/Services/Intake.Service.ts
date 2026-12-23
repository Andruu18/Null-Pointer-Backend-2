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
  listPendingAlerts: async (since: Date) => {
    return await IntakeModel.find({
      status: INTAKE_STATUS.OVERDUE,
      scheduledAt: { $gte: since },
      alertedAt: null,
    });
  },
  claimAlert: async (id: Types.ObjectId) => {
    return await IntakeModel.findOneAndUpdate(
      { _id: id, status: INTAKE_STATUS.OVERDUE, alertedAt: null },
      { $set: { alertedAt: new Date() } },
    );
  },
  markOverdue: async (limit: Date) => {
    return await IntakeModel.updateMany(
      { status: INTAKE_STATUS.PENDING, scheduledAt: { $lte: limit } },
      { $set: { status: INTAKE_STATUS.OVERDUE } },
    );
  },
  listByRange: async (person: string, from: Date, to: Date) => {
    return await IntakeModel.find({
      person,
      scheduledAt: { $gte: from, $lte: to },
    })
      .populate("treatment")
      .sort({ scheduledAt: 1 });
  },
  findOne: async (treatment: Types.ObjectId, scheduledAt: Date) => {
    return await IntakeModel.findOne({ treatment, scheduledAt });
  },
  removeFuturePending: async (treatment: string) => {
    return await IntakeModel.deleteMany({
      treatment,
      status: INTAKE_STATUS.PENDING,
      scheduledAt: { $gt: new Date() },
    });
  },
};

export { intakeServices };