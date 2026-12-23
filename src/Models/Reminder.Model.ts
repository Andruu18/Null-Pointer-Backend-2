import { model, Schema, Types } from "mongoose";

interface Reminder {
  activity: Types.ObjectId;
  originalDate: Date; 
}

const reminderSchema = new Schema<Reminder>(
  {
    activity: { type: Schema.Types.ObjectId, ref: "Activity", required: true },
    originalDate: { type: Date, required: true },
  },
  { timestamps: true },
);
reminderSchema.index({ activity: 1, originalDate: 1 }, { unique: true });

const ReminderModel = model<Reminder>("Reminder", reminderSchema);

export type { Reminder };
export { ReminderModel };