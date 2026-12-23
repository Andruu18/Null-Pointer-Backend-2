import { Types } from "mongoose";
import { INTAKE_STATUS, IntakeModel } from "../Models/Intake.Model";

type IntakeAuthor = { _id: Types.ObjectId; name: string; lastname: string };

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
    ).populate<{ confirmedBy?: IntakeAuthor }>("confirmedBy", "name lastname");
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
  confirmByCompanion: async (id: string, person: string, companion: string) => {
    return await IntakeModel.findOneAndUpdate(
      { _id: id, person, status: { $in: [INTAKE_STATUS.PENDING, INTAKE_STATUS.OVERDUE] } },
      {
        $set: {
          status: INTAKE_STATUS.CONFIRMED,
          confirmedAt: new Date(),
          confirmedBy: new Types.ObjectId(companion),
        },
      },
      { returnDocument: "after" },
    );
  },
  findOpen: async (id: string, person: string) => {
    return await IntakeModel.findOne({
      _id: id,
      person,
      status: { $in: [INTAKE_STATUS.PENDING, INTAKE_STATUS.OVERDUE] },
    });
  },
  postpone: async (id: string, person: string, until: Date) => {
    return await IntakeModel.findOneAndUpdate(
      { _id: id, person, status: { $in: [INTAKE_STATUS.PENDING, INTAKE_STATUS.OVERDUE] } },
      { $set: { status: INTAKE_STATUS.PENDING, snoozedUntil: until }, $unset: { alertedAt: 1 } },
      { returnDocument: "after" },
    );
  },
  skip: async (id: string, person: string) => {
    return await IntakeModel.findOneAndUpdate(
      { _id: id, person, status: { $in: [INTAKE_STATUS.PENDING, INTAKE_STATUS.OVERDUE] } },
      {
        $set: {
          status: INTAKE_STATUS.SKIPPED,
          skippedAt: new Date(),
          skippedBy: new Types.ObjectId(person),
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
      {
        status: INTAKE_STATUS.PENDING,
        scheduledAt: { $lte: limit },
        $or: [{ snoozedUntil: null }, { snoozedUntil: { $lte: limit } }],
      },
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
    return await IntakeModel.findOne({ treatment, scheduledAt }).populate<{
      confirmedBy?: IntakeAuthor;
    }>("confirmedBy", "name lastname");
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