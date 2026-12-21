import { isValidObjectId, Types } from "mongoose";
import { GROUP_ACTION } from "../Models/GroupLog";
import { MEMBERSHIP_STATUS } from "../Models/Membership.Model";
import { USER_ROLE } from "../Models/User.Model";
import { consentLogServices } from "../Services/ConsentLog.Service";
import { consentServices } from "../Services/Consent.Service";
import { groupLogServices } from "../Services/GroupLog.Service";
import { groupServices } from "../Services/Group.Service";
import { invitationServices } from "../Services/Invitation.Service";
import { membershipServices } from "../Services/Membership.Service";
import { userServices } from "../Services/User.Service";
import { Actor,groupLogUseCases } from "./GroupLog.UseCase";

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

      await groupServices.deleteById(groupCreated.id);
      throw error;
    }

    await groupLogUseCases.record(groupCreated.id, GROUP_ACTION.GROUP_CREATED, {
      id: user_id,
      role: user.role,
    });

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
      if (!group) return [];

      return [
        {
          _id: group._id,
          name: group.name,
          role: m.role, 
          isAdmin: m.isAdmin,
          createdAt: group.createdAt,
          createdBy: group.createdBy,
        },
      ];
    });
  },

  rename: async (groupId: string, name: string, actor: Actor) => {
    const group = await groupServices.updateName(groupId, name, actor.id);
    if (!group) throw new Error("GROUP-NOT-FOUND");

    await groupLogUseCases.record(groupId, GROUP_ACTION.GROUP_RENAMED, actor, {
      detail: group.name,
    });

    return group;
  },

 
  remove: async (groupId: string, userId: string) => {
    const group = await groupServices.findById(groupId);
    if (!group) throw new Error("GROUP-NOT-FOUND");

    if (group.createdBy.toString() !== userId) {
      throw new Error("NOT-GROUP-CREATOR");
    }

 
    await invitationServices.deleteByGroup(groupId);
    await consentServices.deleteByGroup(groupId);
    await consentLogServices.deleteByGroup(groupId);
    await groupLogServices.deleteByGroup(groupId);
    await membershipServices.deleteByGroup(groupId);
    await groupServices.deleteById(groupId);
  },
};

export type { GroupCreator };
export { groupUseCases };