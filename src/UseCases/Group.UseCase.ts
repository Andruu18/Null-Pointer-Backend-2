import { isValidObjectId, Types } from "mongoose";
import { MEMBERSHIP_STATUS } from "../Models/Membership.Model";
import { USER_ROLE } from "../Models/User.Model";
import { groupServices } from "../Services/Group.Service";
import { membershipServices } from "../Services/membership.Service";
import { userServices } from "../Services/User.Service";

type GroupCreator = {
  _id: Types.ObjectId;
  name: string;
  lastname: string;
};

type PopulatedGroup = {
  _id: Types.ObjectId;
  name: string;
  createdAt: Date;
  createdBy: GroupCreator | null;
};

const groupUseCases = {
  create: async (name: string, user_id: string) => {
    if (!isValidObjectId(user_id)) throw new Error("USER-NOT-FOUND");

    const user = await userServices.findById(user_id);
    if (!user) throw new Error("USER-NOT-FOUND");

    // El paciente no puede crear grupos
    if (user.role === USER_ROLE.OLDER_ADULT) {
      throw new Error("USER-NOT-ALLOWED");
    }

    const groupCreated = await groupServices.create({
      name,
      createdBy: user._id,
    });

    try {
      await membershipServices.create({
        user: user._id,
        group: groupCreated._id,
        role: user.role,
        isAdmin: true,
        status: MEMBERSHIP_STATUS.ACTIVE,
      });
    } catch (error) {
      // Compensación: no dejar un grupo sin integrantes
      await groupServices.deleteById(groupCreated.id);
      throw error;
    }

    return {
      ...groupCreated.toObject(),
      createdBy: {
        _id: user._id,
        name: user.name,
        lastname: user.lastname,
        role: user.role,
      },
    };
  },

  listMine: async (user_id: string) => {
    if (!isValidObjectId(user_id)) return [];

    const memberships = await membershipServices.listActiveByUser(user_id);

    return memberships.flatMap((m) => {
      const group = m.group as unknown as PopulatedGroup | null;
      if (!group) return []; // por si el grupo fue borrado

      return [
        {
          _id: group._id,
          name: group.name,
          role: m.role, // tu rol en este grupo
          isAdmin: m.isAdmin,
          createdAt: group.createdAt,
          createdBy: group.createdBy, // quien lo creó
        },
      ];
    });
  },

  rename: async (groupId: string, name: string) => {
    const group = await groupServices.updateName(groupId, name);
    if (!group) throw new Error("GROUP-NOT-FOUND");
    return group;
  },
};

export type { GroupCreator };
export { groupUseCases };