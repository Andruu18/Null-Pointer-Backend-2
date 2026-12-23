import { model, Schema, Types } from "mongoose";

interface Notification {
  user: Types.ObjectId;
  title: string;
  body: string;
  url: string;
  readAt?: Date; // vacío: todavía no la vio
  createdAt?: Date;
}

const notificationSchema = new Schema<Notification>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    url: { type: String, default: "/" },
    readAt: { type: Date },
  },
  { timestamps: true },
);
notificationSchema.index({ user: 1, createdAt: -1 });
// Se borran solas a los 30 díass
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

const NotificationModel = model<Notification>("Notification", notificationSchema);

export type { Notification };
export { NotificationModel };