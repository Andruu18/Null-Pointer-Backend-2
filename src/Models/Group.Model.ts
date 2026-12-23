import { model, Schema, Types } from "mongoose";

interface Group {
  name: string;
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const groupSchema = new Schema<Group>(
  {
    name: { type: String, required: true, trim: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

const GroupModel = model<Group>("Group", groupSchema);

export type { Group };
export { GroupModel };