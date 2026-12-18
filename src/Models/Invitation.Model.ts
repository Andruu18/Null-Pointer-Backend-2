import { model, Schema, Types } from "mongoose";
import { USER_ROLE } from "./User.Model";

enum INVITATION_STATUS {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  REJECTED = "REJECTED",
}

interface Invitation {
  group: Types.ObjectId;
  code: string;
  role: USER_ROLE; // rol con el que entra al grupo
  createdBy: Types.ObjectId;
  expiresAt: Date;
  status: INVITATION_STATUS;
  usedBy?: Types.ObjectId;
  usedAt?: Date;
  createdAt?: Date;
}

const invitationSchema = new Schema<Invitation>(
  {
    group: { type: Schema.Types.ObjectId, ref: "Group", required: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    role: { type: String, enum: Object.values(USER_ROLE), required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    expiresAt: { type: Date, required: true },
    status: {
      type: String,
      enum: Object.values(INVITATION_STATUS),
      default: INVITATION_STATUS.PENDING,
    },
    usedBy: { type: Schema.Types.ObjectId, ref: "User" },
    usedAt: { type: Date },
  },
  { timestamps: true },
);

invitationSchema.index({ group: 1, createdAt: -1 });

const InvitationModel = model<Invitation>("Invitation", invitationSchema);

export type { Invitation };
export { INVITATION_STATUS, InvitationModel };