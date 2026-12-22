import { model, Schema, Types } from "mongoose";
import { USER_ROLE } from "./User.Model";


enum GROUP_ACTION {
  GROUP_CREATED = "GROUP-CREATED",
  GROUP_RENAMED = "GROUP-RENAMED",
  INVITATION_CREATED = "INVITATION-CREATED",
  INVITATION_ACCEPTED = "INVITATION-ACCEPTED",
  INVITATION_REJECTED = "INVITATION-REJECTED",
  ADMIN_GRANTED = "ADMIN-GRANTED",
  ADMIN_REVOKED = "ADMIN-REVOKED",
  MEMBER_REMOVED = "MEMBER-REMOVED",
  MEMBER_LEFT = "MEMBER-LEFT",
  CONSENT_GRANTED = "CONSENT-GRANTED",
  CONSENT_REVOKED = "CONSENT-REVOKED",
}


interface GroupLog {
  group: Types.ObjectId;
  action: GROUP_ACTION;
  performedBy: Types.ObjectId;
  performedByRole: USER_ROLE; 
  target?: Types.ObjectId; 
  detail?: string; 
  createdAt?: Date;
}

const groupLogSchema = new Schema<GroupLog>(
  {
    group: { type: Schema.Types.ObjectId, ref: "Group", required: true },
    action: { type: String, enum: Object.values(GROUP_ACTION), required: true },
    performedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    performedByRole: { type: String, enum: Object.values(USER_ROLE), required: true },
    target: { type: Schema.Types.ObjectId, ref: "User" },
    detail: { type: String, trim: true, maxlength: 60 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

groupLogSchema.index({ group: 1, createdAt: -1 });

const GroupLogModel = model<GroupLog>("GroupLog", groupLogSchema);

export type { GroupLog };
export { GROUP_ACTION, GroupLogModel };