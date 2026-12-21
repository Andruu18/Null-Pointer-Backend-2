import { isValidObjectId, Types } from "mongoose";
import { GROUP_ACTION } from "../Models/GroupLog";
import { MEMBERSHIP_STATUS } from "../Models/Membership.Model";
import { USER_ROLE } from "../Models/User.Model";
import { membershipServices } from "../Services/Membership.Service";
import { consentUseCases } from "./Consent.UseCase";
import { Actor, groupLogUseCases } from "./GroupLog.UseCase";
import { groupServices } from "../Services/Group.Service";

type PopulatedUser = { _id: Types.ObjectId; name: string; lastname: string };

const memberUseCases = {
  list: async (groupId: string) => {
    const memberships = await membershipServices.listActiveByGroup(groupId);

    return memberships.flatMap((m) => {
      const user = m.user as unknown as PopulatedUser | null;
      if (!user) return [];
      return [
        {
          userId: user._id,
          name: user.name,
          lastname: user.lastname,
          role: m.role,
          isAdmin: m.isAdmin,
          joinedAt: m.createdAt,
        },
      ];
    });
  },

  listPeople: async (groupId: string) => {
    const memberships = await membershipServices.listActiveByRole(
      groupId,
      USER_ROLE.OLDER_ADULT,
    );

    return memberships.flatMap((m) => {
      const user = m.user as unknown as PopulatedUser | null;
      if (!user) return [];
      return [{ userId: user._id, name: user.name, lastname: user.lastname }];
    });
  },

  update: async (
    groupId: string,
    targetUserId: string,
    isAdmin: boolean,
    actor: Actor,
  ) => {
    if (!isValidObjectId(targetUserId)) throw new Error("MEMBER-NOT-FOUND");

    const target = await membershipServices.findActive(groupId, targetUserId);
    if (!target) throw new Error("MEMBER-NOT-FOUND");

    if (!isAdmin && target.isAdmin) {

      if (targetUserId !== actor.id) {
        const group = await groupServices.findById(groupId);
        if (group?.createdBy.toString() === targetUserId) {
          throw new Error("CANNOT-DEMOTE-CREATOR");
        }
      }


      const others = await membershipServices.countActiveAdmins(
        groupId,
        targetUserId,
      );
      if (others === 0) throw new Error("LAST-ADMIN");
    }

    const updated = await membershipServices.update(groupId, targetUserId, {
      isAdmin,
      updatedBy: new Types.ObjectId(actor.id),
    });
    if (!updated) throw new Error("MEMBER-NOT-FOUND");

    // Solo se registra si realmente cambió
    if (target.isAdmin !== isAdmin) {
      await groupLogUseCases.record(
        groupId,
        isAdmin ? GROUP_ACTION.ADMIN_GRANTED : GROUP_ACTION.ADMIN_REVOKED,
        actor,
        { target: targetUserId },
      );
    }

    return { userId: targetUserId, isAdmin: updated.isAdmin };
  },

  revoke: async (groupId: string, targetUserId: string, actor: Actor) => {
    if (!isValidObjectId(targetUserId)) throw new Error("MEMBER-NOT-FOUND");

    const target = await membershipServices.findActive(groupId, targetUserId);
    if (!target) throw new Error("MEMBER-NOT-FOUND");

    if (targetUserId !== actor.id) {
      const group = await groupServices.findById(groupId);
      if (group?.createdBy.toString() === targetUserId) {
        throw new Error("CANNOT-REMOVE-CREATOR");
      }
    }

    if (target.isAdmin) {
      const others = await membershipServices.countActiveAdmins(
        groupId,
        targetUserId,
      );
      if (others === 0) throw new Error("LAST-ADMIN");
    }

    await membershipServices.update(groupId, targetUserId, {
      status: MEMBERSHIP_STATUS.REVOKED,
      isAdmin: false,
      updatedBy: new Types.ObjectId(actor.id),
    });

    await consentUseCases.revokeAllInvolving(groupId, targetUserId, actor.id);

    const leftByItself = targetUserId === actor.id;
    await groupLogUseCases.record(
      groupId,
      leftByItself ? GROUP_ACTION.MEMBER_LEFT : GROUP_ACTION.MEMBER_REMOVED,
      actor,
      leftByItself ? {} : { target: targetUserId },
    );
  },
};

export { memberUseCases };
