import { isValidObjectId } from "mongoose";
import {
  HelpRequestModel,
  HELP_REQUEST_STATUS,
  HelpRequestStatus,
  HelpRequestType,
} from "../Models/helpRequest.models";

const POPULATE_ASSIGNED = { path: "assignedTo", select: "name lastname role" };

export const createHelpRequest = async (
  requesterId: string,
  type: HelpRequestType,
  notes?: string,
  alternativePhone?: string
) => {
  const doc = await HelpRequestModel.create({
    requesterId,
    type,
    status: HELP_REQUEST_STATUS.PENDING,
    ...(notes ? { notes } : {}),
    ...(alternativePhone ? { alternativePhone } : {}),
  });
  return doc.populate(POPULATE_ASSIGNED);
};

export const getHelpRequestById = async (id: string) => {
  if (!isValidObjectId(id)) {
    throw new Error("INVALID_ID");
  }
  const doc = await HelpRequestModel.findById(id).populate(POPULATE_ASSIGNED);
  if (!doc) {
    throw new Error("HELP_REQUEST_NOT_FOUND");
  }
  return doc;
};

export const getLatestHelpRequestForUser = async (
  requesterId: string,
  type?: HelpRequestType
) => {
  const filter: Record<string, unknown> = { requesterId };
  if (type) filter.type = type;
  const doc = await HelpRequestModel.findOne(filter)
    .sort({ createdAt: -1 })
    .populate(POPULATE_ASSIGNED);
  if (!doc) {
    throw new Error("HELP_REQUEST_NOT_FOUND");
  }
  return doc;
};

export const updateHelpRequestStatus = async (
  id: string,
  status: HelpRequestStatus,
  assignedTo?: string
) => {
  if (!isValidObjectId(id)) {
    throw new Error("INVALID_ID");
  }
  const update: Record<string, unknown> = { status };
  if (assignedTo) {
    if (!isValidObjectId(assignedTo)) throw new Error("INVALID_ASSIGNED_TO");
    update.assignedTo = assignedTo;
  }
  const doc = await HelpRequestModel.findByIdAndUpdate(
    id,
    { $set: update },
    { new: true, runValidators: true }
  ).populate(POPULATE_ASSIGNED);
  if (!doc) {
    throw new Error("HELP_REQUEST_NOT_FOUND");
  }
  return doc;
};
