import { model, Schema, Types } from "mongoose";

interface Activity {
  title: string;
  date: Date;
  place?: string;
  userId: Types.ObjectId;
}

const activitySchema = new Schema<Activity>(
  {
    title: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    place: { type: String, trim: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

const ActivityModel = model<Activity>("Activity", activitySchema);

export type { Activity };
export { ActivityModel };