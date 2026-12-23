import { model, Schema, Types } from "mongoose";

enum FONT_SIZE {
  SMALL = "small",
  NORMAL = "normal",
  LARGE = "large",
}

interface Preferences {
  user: Types.ObjectId;
  fontSize: FONT_SIZE;
  highContrast: boolean;
  darkMode: boolean;
  dictation: boolean;
}

const preferencesSchema = new Schema<Preferences>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    fontSize: {
      type: String,
      enum: Object.values(FONT_SIZE),
      default: FONT_SIZE.NORMAL,
    },
    highContrast: { type: Boolean, default: false },
    darkMode: { type: Boolean, default: false },
    dictation: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const PreferencesModel = model<Preferences>("Preferences", preferencesSchema);

export type { Preferences };
export { FONT_SIZE, PreferencesModel };
