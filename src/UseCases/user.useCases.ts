import { isValidObjectId } from "mongoose";
import { getProfile, updateProfile } from "../Services/user.service";
import { UserUpdateInput } from "../Models/user.models";

const ALLOWED_FIELDS: (keyof UserUpdateInput)[] = ["name", "lastname", "email"];

const assertValidId = (userId: string) => {
  if (!userId || !isValidObjectId(userId)) {
    throw new Error("INVALID_USER_ID");
  }
};

export const getMe = async (userId: string) => {
  assertValidId(userId);
  return getProfile(userId);
};

export const updateMe = async (userId: string, data: UserUpdateInput) => {
  assertValidId(userId);

  const sanitized: UserUpdateInput = {};
  for (const field of ALLOWED_FIELDS) {
    if (data[field] !== undefined) {
      const value = data[field];
      if (typeof value !== "string" || value.trim() === "") {
        throw new Error("INVALID_FIELD");
      }
      sanitized[field] = value.trim();
    }
  }

  if (Object.keys(sanitized).length === 0) {
    throw new Error("EMPTY_UPDATE");
  }

  if (sanitized.email) {
    sanitized.email = sanitized.email.toLowerCase();
  }

  return updateProfile(userId, sanitized);
};