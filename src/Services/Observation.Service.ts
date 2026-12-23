import { Observation, ObservationModel } from "../Models/Observation.Model";

const observationServices = {
  create: async (data: Observation) => {
    const observation = await ObservationModel.create(data);
    return await observation.populate("author", "name lastname");
  },
  listByPerson: async (group: string, person: string) => {
    return await ObservationModel.find({ group, person })
      .sort({ createdAt: -1 })
      .populate("author", "name lastname");
  },
};

export { observationServices };