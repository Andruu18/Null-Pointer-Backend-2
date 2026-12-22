import { model, Schema, Types } from "mongoose";
import { USER_ROLE } from "./User.Model";

enum MEMBERSHIP_STATUS {
  ACTIVE = "ACTIVE",
  REVOKED = "REVOKED",
}

interface Membership {
  group: Types.ObjectId;
  user: Types.ObjectId;
  role: USER_ROLE; 
  isAdmin: boolean;
  status: MEMBERSHIP_STATUS;
  updatedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const membershipSchema = new Schema<Membership>(
  {
    group: { type: Schema.Types.ObjectId, ref: "Group", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: Object.values(USER_ROLE), required: true },
    isAdmin: { type: Boolean, default: false },
    status: {
      type: String,
      enum: Object.values(MEMBERSHIP_STATUS),
      default: MEMBERSHIP_STATUS.ACTIVE,
    },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

membershipSchema.index({ group: 1, user: 1 }, { unique: true });
membershipSchema.index({ user: 1, status: 1 });
membershipSchema.index({ group: 1, status: 1 });

const MembershipModel = model<Membership>("Membership", membershipSchema);

export type { Membership };
export { MEMBERSHIP_STATUS, MembershipModel };