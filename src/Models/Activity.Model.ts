import { model, Schema, Types } from "mongoose";

enum RECURRENCE {
  NONE = "NONE",
  DAILY = "DAILY",
  WEEKLY = "WEEKLY",
}

interface ActivityException {
  originalDate: Date;
  title?: string;
  date?: Date;
  place?: string;
  cancelled?: boolean;
}

interface Activity {
  title: string;
  date: Date;
  place?: string;
  userId: Types.ObjectId;
  recurrence: RECURRENCE;
  exceptions: ActivityException[];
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
  },
  { timestamps: true },
);

const ActivityModel = model<Activity>("Activity", activitySchema);

export type { Activity, ActivityException };
export { ActivityModel, RECURRENCE };