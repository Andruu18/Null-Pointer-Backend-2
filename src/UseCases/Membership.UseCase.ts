import { isValidObjectId, Types } from "mongoose";
import { MEMBERSHIP_STATUS } from "../Models/Membership.Model";
import { USER_ROLE } from "../Models/User.Model";
import { membershipServices } from "../Services/membership.Service";
import { consentUseCases } from "./Consent.UseCase";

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

  // Adultos mayores del grupo: son las "personas objetivo" del selector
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
    changes: { role?: USER_ROLE; isAdmin?: boolean },
  ) => {
    if (!isValidObjectId(targetUserId)) throw new Error("MEMBER-NOT-FOUND");

    const target = await membershipServices.findActive(groupId, targetUserId);
    if (!target) throw new Error("MEMBER-NOT-FOUND");

    // Siempre tiene que quedar al menos un administrador activo
    if (changes.isAdmin === false && target.isAdmin) {
      const others = await membershipServices.countActiveAdmins(groupId, targetUserId);
      if (others === 0) throw new Error("LAST-ADMIN");
    }

    const fields: { role?: USER_ROLE; isAdmin?: boolean } = {};
    if (changes.role !== undefined) fields.role = changes.role;
    if (changes.isAdmin !== undefined) fields.isAdmin = changes.isAdmin;

    const updated = await membershipServices.update(groupId, targetUserId, fields);
    if (!updated) throw new Error("MEMBER-NOT-FOUND");

    return { userId: targetUserId, role: updated.role, isAdmin: updated.isAdmin };
  },

  revoke: async (groupId: string, targetUserId: string, actorId: string) => {
    if (!isValidObjectId(targetUserId)) throw new Error("MEMBER-NOT-FOUND");

    const target = await membershipServices.findActive(groupId, targetUserId);
    if (!target) throw new Error("MEMBER-NOT-FOUND");

    if (target.isAdmin) {
      const others = await membershipServices.countActiveAdmins(groupId, targetUserId);
      if (others === 0) throw new Error("LAST-ADMIN");
    }

    await membershipServices.update(groupId, targetUserId, {
      status: MEMBERSHIP_STATUS.REVOKED,
      isAdmin: false,
    });

    // Los permisos que daba o recibía esa persona se revocan junto con el acceso
    await consentUseCases.revokeAllInvolving(groupId, targetUserId, actorId);
  },
};

export { memberUseCases };