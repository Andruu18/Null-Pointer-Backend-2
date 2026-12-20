import {
  Membership,
  MembershipModel,
  MEMBERSHIP_STATUS,
} from "../Models/Membership.Model";
import { USER_ROLE } from "../Models/User.Model";

const membershipServices = {
  create: async (membership: Membership) => {
    await MembershipModel.create(membership);
  },
  findOne: async (group: string, user: string) => {
    return await MembershipModel.findOne({ group, user });
  },
  findActive: async (group: string, user: string) => {
    return await MembershipModel.findOne({
      group,
      user,
      status: MEMBERSHIP_STATUS.ACTIVE,
    });
  },
  update: async (
    group: string,
    user: string,
    fields: Partial<Pick<Membership, "role" | "isAdmin" | "status" | "updatedBy">>,
  ) => {
    return await MembershipModel.findOneAndUpdate({ group, user }, fields, {
      new: true,
      runValidators: true,
    });
  },

  countActiveAdmins: async (group: string, excludeUser?: string) => {
    return await MembershipModel.countDocuments({
      group,
      status: MEMBERSHIP_STATUS.ACTIVE,
      isAdmin: true,
      ...(excludeUser ? { user: { $ne: excludeUser } } : {}),
    });
  },
  listActiveByGroup: async (group: string) => {
    return await MembershipModel.find({ group, status: MEMBERSHIP_STATUS.ACTIVE })
      .populate("user", "name lastname")
      .sort({ createdAt: 1 });
  },
  listActiveByRole: async (group: string, role: USER_ROLE) => {
    return await MembershipModel.find({
      group,
      role,
      status: MEMBERSHIP_STATUS.ACTIVE,
    })
      .populate("user", "name lastname")
      .sort({ createdAt: 1 });
  },
  // Grupos de una persona, con los datos de quien creó cada uno
  listActiveByUser: async (user: string) => {
    return await MembershipModel.find({
      user,
      status: MEMBERSHIP_STATUS.ACTIVE,
    })
      .populate({
        path: "group",
        populate: { path: "createdBy", select: "name lastname" },
      })
      .sort({ createdAt: -1 });
  },
  deleteByGroup: async (group: string) => {
    await MembershipModel.deleteMany({ group });
  },
};

export { membershipServices };