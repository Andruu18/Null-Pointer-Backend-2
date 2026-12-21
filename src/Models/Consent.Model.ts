import { model, Schema, Types } from "mongoose";

enum CONSENT_CATEGORY {
  AGENDA = "AGENDA",
  MEDICATION = "MEDICATION",
  TRACKING = "TRACKING",
  ALERTS = "ALERTS",
  LOCATION = "LOCATION",
}

interface Consent {
  group: Types.ObjectId;
  person: Types.ObjectId; // adulto mayor dueño de la información
  member: Types.ObjectId; // integrante que recibe el permiso
  category: CONSENT_CATEGORY;
  granted: boolean;
  updatedAt?: Date;
}

const consentSchema = new Schema<Consent>(
  {
    group: { type: Schema.Types.ObjectId, ref: "Group", required: true },
    person: { type: Schema.Types.ObjectId, ref: "User", required: true },
    member: { type: Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: String, enum: Object.values(CONSENT_CATEGORY), required: true },
    granted: { type: Boolean, required: true, default: false },
  },
  { timestamps: true },
);

// Un solo registro por persona, integrante y categoría
consentSchema.index(
  { group: 1, person: 1, member: 1, category: 1 },
  { unique: true },
);

const ConsentModel = model<Consent>("Consent", consentSchema);

export type { Consent };
export { CONSENT_CATEGORY, ConsentModel };