import { model, Schema, Types } from "mongoose";

enum INTAKE_STATUS {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  OVERDUE = "OVERDUE",
}

interface Intake {
  treatment: Types.ObjectId;
  person: Types.ObjectId;
  scheduledAt: Date;
  status: INTAKE_STATUS;
  confirmedAt?: Date;
  confirmedBy?: Types.ObjectId;
  alertedAt?: Date;
}

const intakeSchema = new Schema<Intake>(
  {
    treatment: { type: Schema.Types.ObjectId, ref: "Treatment", required: true },
    person: { type: Schema.Types.ObjectId, ref: "User", required: true },
    scheduledAt: { type: Date, required: true },
    status: {
      type: String,
      enum: Object.values(INTAKE_STATUS),
      default: INTAKE_STATUS.PENDING,
    },
    confirmedAt: { type: Date },
    confirmedBy: { type: Schema.Types.ObjectId, ref: "User" },
    alertedAt: { type: Date },
  },
  { timestamps: true },
);
intakeSchema.index({ treatment: 1, scheduledAt: 1 }, { unique: true });
intakeSchema.index({ person: 1, scheduledAt: 1 });
intakeSchema.index({ status: 1, scheduledAt: 1 });

const IntakeModel = model<Intake>("Intake", intakeSchema);

export type { Intake };
export { INTAKE_STATUS, IntakeModel };