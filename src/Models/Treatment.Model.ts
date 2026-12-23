import { model, Schema, Types } from "mongoose";

interface Treatment {
    person: Types.ObjectId;
    name: string;
    dose: string;
    instructions: string;
    times: string[];
    days: number[];
    startDate: Date;
    endDate?: Date;
    finishedAt?: Date;
    scheduleChangedAt?: Date;
    createdBy: Types.ObjectId;
    updatedBy?: Types.ObjectId;
    createdAt?: Date;
    updatedAt?: Date;
}

const treatmentSchema = new Schema<Treatment>(
    {
        person: { type: Schema.Types.ObjectId, ref: "User", required: true },
        name: { type: String, required: true, trim: true },
        dose: { type: String, required: true, trim: true },
        instructions: { type: String, required: true, trim: true },
        times: { type: [String], default: [] },
        days: { type: [Number], default: [] },
        startDate: { type: Date, required: true },
        endDate: { type: Date },
        finishedAt: { type: Date },
        scheduleChangedAt: { type: Date },
        createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
        updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
    },
    { timestamps: true },
);

treatmentSchema.index({ person: 1, startDate: -1 });

const TreatmentModel = model<Treatment>("Treatment", treatmentSchema);

export type { Treatment };
export { TreatmentModel };