import { isValidObjectId } from "mongoose";
import {
  createHelpRequest,
  getHelpRequestById,
  getLatestHelpRequestForUser,
  updateHelpRequestStatus,
} from "../Services/helpRequest.service";
import {
  HELP_REQUEST_STATUS,
  HELP_REQUEST_TYPE,
  HelpRequestStatus,
  HelpRequestType,
} from "../Models/helpRequest.models";

const isValidType = (value: unknown): value is HelpRequestType =>
  typeof value === "string" && (Object.values(HELP_REQUEST_TYPE) as string[]).includes(value);

const isValidStatus = (value: unknown): value is HelpRequestStatus =>
  typeof value === "string" &&
  (Object.values(HELP_REQUEST_STATUS) as string[]).includes(value);

const assertUserId = (userId: string) => {
  if (!userId || !isValidObjectId(userId)) {
    throw new Error("INVALID_USER_ID");
  }
};

export const createHelpRequestUseCase = async (
  requesterId: string,
  type: unknown,
  notes?: unknown,
  alternativePhone?: unknown
) => {
  assertUserId(requesterId);
  if (!isValidType(type)) throw new Error("INVALID_TYPE");
  const safeNotes = typeof notes === "string" && notes.trim() ? notes.trim() : undefined;
  const safePhone =
    typeof alternativePhone === "string" && alternativePhone.trim()
      ? alternativePhone.trim()
      : undefined;
  return createHelpRequest(requesterId, type, safeNotes, safePhone);
};

export const getHelpRequestStatusUseCase = async (
  id: string,
  requesterId: string,
  role?: string
) => {
  assertUserId(requesterId);
  const doc = await getHelpRequestById(id);
  const isOwner = doc.requesterId.toString() === requesterId;
  const isAttendantRole = role === "CAREGIVER" || role === "FAMILY";
  if (!isOwner && !isAttendantRole) {
    throw new Error("FORBIDDEN");
  }
  return doc;
};
