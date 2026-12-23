import { Schema, model, Types } from "mongoose";

export const HELP_REQUEST_TYPE = {
  HELP: "HELP",
  CALL: "CALL",
} as const;

export type HelpRequestType =
  (typeof HELP_REQUEST_TYPE)[keyof typeof HELP_REQUEST_TYPE];

export const HELP_REQUEST_STATUS = {
  PENDING: "PENDING",
  ACCEPTED: "ACCEPTED",
  IN_PROGRESS: "IN_PROGRESS",
  RESOLVED: "RESOLVED",
  CANCELLED: "CANCELLED",
} as const;

export type HelpRequestStatus =
  (typeof HELP_REQUEST_STATUS)[keyof typeof HELP_REQUEST_STATUS];

export interface HelpRequest {
  requesterId: Types.ObjectId;
  type: HelpRequestType;
  status: HelpRequestStatus;
  notes?: string;
  assignedTo?: Types.ObjectId;
  alternativePhone?: string;
}

const helpRequestSchema = new Schema<HelpRequest>(
  {
    requesterId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: Object.values(HELP_REQUEST_TYPE),
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(HELP_REQUEST_STATUS),
      default: HELP_REQUEST_STATUS.PENDING,
      required: true,
    },
    notes: { type: String, trim: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User" },
    alternativePhone: { type: String, trim: true },
  },
  { timestamps: true }
);

export const HelpRequestModel = model<HelpRequest>("HelpRequest", helpRequestSchema);
