import { model, Schema, Types } from "mongoose";
import { CONSENT_CATEGORY } from "./Consent.Model";

interface ConsentLog {
  group: Types.ObjectId;
  person: Types.ObjectId;
  member: Types.ObjectId;
  category: CONSENT_CATEGORY;
  granted: boolean; // estado nuevo
  performedBy: Types.ObjectId;
  reason: string; // MANUAL o MEMBERSHIP-REVOKED
  createdAt?: Date;
}

const consentLogSchema = new Schema<ConsentLog>(
  {
    group: { type: Schema.Types.ObjectId, ref: "Group", required: true },
    person: { type: Schema.Types.ObjectId, ref: "User", required: true },
    member: { type: Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: String, enum: Object.values(CONSENT_CATEGORY), required: true },
    granted: { type: Boolean, required: true },
    performedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reason: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

consentLogSchema.index({ group: 1, person: 1, createdAt: -1 });

const ConsentLogModel = model<ConsentLog>("ConsentLog", consentLogSchema);

export type { ConsentLog };
export { ConsentLogModel };