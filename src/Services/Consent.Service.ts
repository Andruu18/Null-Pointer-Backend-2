import { Types } from "mongoose";
import { CONSENT_CATEGORY, ConsentModel } from "../Models/Consent.Model";

const consentServices = {
  isGranted: async (
    group: string,
    person: string,
    member: string,
    category: CONSENT_CATEGORY,
  ): Promise<boolean> => {
    const found = await ConsentModel.exists({
      group,
      person,
      member,
      category,
      granted: true,
    });
    return found !== null;
  },
  listByPerson: async (group: string, person: string, member?: string) => {
    return await ConsentModel.find({
      group,
      person,
      ...(member ? { member } : {}),
    })
      .populate("member", "name lastname")
      .sort({ updatedAt: -1 });
  },
  // Crea o actualiza, y devuelve el estado anterior (false si no existía)
  setGranted: async (
    group: string,
    person: string,
    member: string,
    category: CONSENT_CATEGORY,
    granted: boolean,
  ): Promise<boolean> => {
    const previous = await ConsentModel.findOneAndUpdate(
      { group, person, member, category },
      { $set: { granted } },
      { upsert: true, returnDocument: "before" },
    );
    return previous?.granted ?? false;
  },
  listGrantedInvolving: async (group: string, user: string) => {
    return await ConsentModel.find({
      group,
      granted: true,
      $or: [{ member: user }, { person: user }],
    });
  },
  revokeMany: async (ids: Types.ObjectId[]) => {
    await ConsentModel.updateMany({ _id: { $in: ids } }, { granted: false });
  },
    deleteByGroup: async (group: string) => {
    await ConsentModel.deleteMany({ group });
  },
};

export { consentServices };