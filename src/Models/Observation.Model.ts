import { model, Schema, Types } from "mongoose";

interface Observation {
  group: Types.ObjectId;
  person: Types.ObjectId;
  author: Types.ObjectId;
  text: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const observationSchema = new Schema<Observation>(
  {
    group: { type: Schema.Types.ObjectId, ref: "Group", required: true },
    person: { type: Schema.Types.ObjectId, ref: "User", required: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true },
);

observationSchema.index({ group: 1, person: 1, createdAt: -1 });

const ObservationModel = model<Observation>("Observation", observationSchema);

export type { Observation };
export { ObservationModel };