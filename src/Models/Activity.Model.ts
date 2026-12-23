import { model, Schema, Types } from "mongoose";

enum RECURRENCE {
  NONE = "NONE",
  DAILY = "DAILY",
  WEEKLY = "WEEKLY",
}

enum ACTIVITY_STATUS {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}

interface ActivityException {
  originalDate: Date;
  title?: string;
  date?: Date;
  place?: string;
  cancelled?: boolean;
}

interface ActivityCompletion {
  originalDate: Date;
  completedBy: Types.ObjectId;
  completedAt: Date;
}

interface Activity {
  title: string;
  date: Date;
  place?: string;
  userId: Types.ObjectId;
  recurrence: RECURRENCE;
  exceptions: ActivityException[];
  completions: ActivityCompletion[];
  description?: string;
  notes?: string;
  reminderMinutes?: number;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  cancelledAt?: Date;
  replacedAt?: Date;
}

const exceptionSchema = new Schema<ActivityException>(
  {
    originalDate: { type: Date, required: true },
    title: { type: String, trim: true },
    date: { type: Date },
    place: { type: String, trim: true },
    cancelled: { type: Boolean, default: false },
  },
  { _id: false },
);

const completionSchema = new Schema<ActivityCompletion>(
  {
    originalDate: { type: Date, required: true },
    completedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    completedAt: { type: Date, required: true },
  },
  { _id: false },
);

const activitySchema = new Schema<Activity>(
  {
    title: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    place: { type: String, trim: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    recurrence: {
      type: String,
      enum: Object.values(RECURRENCE),
      default: RECURRENCE.NONE,
    },
    exceptions: { type: [exceptionSchema], default: [] },
    completions: { type: [completionSchema], default: [] },
    description: { type: String, trim: true },
    notes: { type: String, trim: true },
    reminderMinutes: { type: Number, default: 60, min: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
    cancelledAt: { type: Date },
    replacedAt: { type: Date },
  },
  { timestamps: true },
);

const ActivityModel = model<Activity>("Activity", activitySchema);

export type { Activity, ActivityCompletion, ActivityException };
export { ACTIVITY_STATUS, ActivityModel, RECURRENCE };