import { model, Schema, Types } from "mongoose";

interface Treatment {
  person: Types.ObjectId; // adulto mayor que toma el medicamento
  name: string;
  dose: string;
  instructions: string;
  startDate: Date;
  endDate?: Date;
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}
