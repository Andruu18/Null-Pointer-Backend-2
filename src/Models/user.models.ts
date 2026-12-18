import { Schema, model } from "mongoose";

export const USER_ROLE = {
  CAREGIVER: "CAREGIVER",
  FAMILY: "FAMILY",
  OLDER_ADULT: "OLDER_ADULT",
} as const;

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];

export interface UserUpdateInput {
  name?: string;
  lastname?: string;
  email?: string;
}

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    lastname: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: Object.values(USER_ROLE), required: true },
  },
  { timestamps: true }
);

export const UserModel = model("User", userSchema);
