import { model, Schema } from "mongoose";

enum USER_ROLE {
  CAREGIVER = "CAREGIVER",
  FAMILY = "FAMILY",
  OLDER_ADULT = "OLDER-ADULT",
}

interface User {
  name: string;
  lastname: string;
  email: string;
  phone: string;
  password: string;
  role: USER_ROLE;
  avatar?: string;
}

const userSchema = new Schema<User>(
  {
    name: { type: String, required: true, trim: true },
    lastname: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: Object.values(USER_ROLE),
      required: true,
    },
    avatar: { type: String },
  },
  { timestamps: true },
);

const UserModel = model<User>("User", userSchema);

export type { User };
export { USER_ROLE, UserModel };