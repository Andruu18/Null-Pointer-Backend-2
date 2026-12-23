import { Treatment, TreatmentModel } from "../Models/Treatment.Model";

const treatmentServices = {
  create: async (data: Treatment) => {
    return await TreatmentModel.create(data);
  },
  listByPerson: async (person: string) => {
    return await TreatmentModel.find({ person }).sort({ startDate: -1 });
  },
  findOne: async (id: string, person: string) => {
    return await TreatmentModel.findOne({ _id: id, person });
  },
  update: async (id: string, person: string, data: Partial<Treatment>) => {
    return await TreatmentModel.findOneAndUpdate(
      { _id: id, person },
      { $set: data },
      { returnDocument: "after", runValidators: true },
    );
  },
  remove: async (id: string, person: string) => {
    return await TreatmentModel.findOneAndDelete({ _id: id, person });
  },
  listActive: async (today: Date) => {
    return await TreatmentModel.find({
      startDate: { $lte: today },
      $or: [{ endDate: null }, { endDate: { $gte: today } }],
    });
  },
};

export { treatmentServices };