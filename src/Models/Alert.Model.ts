import { model, Schema, Types } from "mongoose";

enum ALERT_TYPE {
  SOS = "SOS",
}

enum ALERT_PRIORITY {
  HIGH = "HIGH",
  NORMAL = "NORMAL",
}

enum ALERT_STATUS {
  OPEN = "OPEN", 
  ACKNOWLEDGED = "ACKNOWLEDGED",
  RESOLVED = "RESOLVED",
}

enum ALERT_ORIGIN {
  SOS_BUTTON = "SOS-BUTTON",
}

interface Alert {
  group: Types.ObjectId;
  person: Types.ObjectId; 
  type: ALERT_TYPE;
  priority: ALERT_PRIORITY;
  status: ALERT_STATUS;
  recipients: Types.ObjectId[];
  origin: ALERT_ORIGIN;
  location?: { lat: number; lng: number };
  acknowledgedBy?: Types.ObjectId;
  acknowledgedAt?: Date;
  resolvedBy?: Types.ObjectId;
  resolvedAt?: Date;
  createdAt?: Date;
}

const alertSchema = new Schema<Alert>(
  {
    group: { type: Schema.Types.ObjectId, ref: "Group", required: true },
    person: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: Object.values(ALERT_TYPE), required: true },
    priority: { type: String, enum: Object.values(ALERT_PRIORITY), required: true },
    status: {
      type: String,
      enum: Object.values(ALERT_STATUS),
      default: ALERT_STATUS.OPEN,
    },
    recipients: [{ type: Schema.Types.ObjectId, ref: "User" }],
    origin: { type: String, enum: Object.values(ALERT_ORIGIN), required: true },
    location: {
      type: new Schema({ lat: Number, lng: Number }, { _id: false }),
      required: false,
    },
    acknowledgedBy: { type: Schema.Types.ObjectId, ref: "User" },
    acknowledgedAt: { type: Date },
    resolvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    resolvedAt: { type: Date },
  },
  { timestamps: true },
);
alertSchema.index({ person: 1, createdAt: -1 });
alertSchema.index({ recipients: 1, createdAt: -1 });

const AlertModel = model<Alert>("Alert", alertSchema);

export type { Alert };
export { ALERT_ORIGIN, ALERT_PRIORITY, ALERT_STATUS, ALERT_TYPE, AlertModel };