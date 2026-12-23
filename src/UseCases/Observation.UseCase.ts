import { Types } from "mongoose";
import { observationServices } from "../Services/Observation.Service";

const observationUseCases = {
  create: async (groupId: string, personId: string, authorId: string, text: string) => {
    return await observationServices.create({
      group: new Types.ObjectId(groupId),
      person: new Types.ObjectId(personId),
      author: new Types.ObjectId(authorId),
      text,
    });
  },
  list: async (groupId: string, personId: string) => {
    return await observationServices.listByPerson(groupId, personId);
  },
};

export { observationUseCases };