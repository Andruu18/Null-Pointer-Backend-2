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
