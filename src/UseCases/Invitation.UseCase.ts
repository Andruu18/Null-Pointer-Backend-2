import { randomInt } from "crypto";
import { Types } from "mongoose";
import { Invitation, INVITATION_STATUS } from "../Models/Invitation.Model";
import { MEMBERSHIP_STATUS } from "../Models/Membership.Model";
import { USER_ROLE } from "../Models/User.Model";
import { groupServices } from "../Services/Group.Service";
import { invitationServices } from "../Services/Invitation.Service";
import { membershipServices } from "../Services/Membership.Service";

const INVITATION_TTL_MS = 48 * 60 * 60 * 1000; // 48 horas

// Sin 0/O ni 1/I/L para que sea fácil de leer y de dictar
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const generateCode = () =>
  Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

const normalizeCode = (code: string) => code.trim().toUpperCase();

const assertUsable = (invitation: Invitation) => {
  if (invitation.status !== INVITATION_STATUS.PENDING) {
    throw new Error("INVITATION-USED");
  }
  if (invitation.expiresAt.getTime() <= Date.now()) {
    throw new Error("INVITATION-EXPIRED");
  }
};

const effectiveStatus = (invitation: Invitation) =>
  invitation.status === INVITATION_STATUS.PENDING &&
  invitation.expiresAt.getTime() <= Date.now()
    ? "EXPIRED"
    : invitation.status;

const invitationUseCases = {
  create: async (groupId: string, role: USER_ROLE, actorId: string) => {
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const invitation = await invitationServices.create({
          group: new Types.ObjectId(groupId),
          code: generateCode(),
          role,
          createdBy: new Types.ObjectId(actorId),
          expiresAt: new Date(Date.now() + INVITATION_TTL_MS),
          status: INVITATION_STATUS.PENDING,
        });
        return {
          _id: invitation._id,
          code: invitation.code,
          role: invitation.role,
          expiresAt: invitation.expiresAt,
          status: invitation.status,
        };
      } catch (error) {
        // 11000 = código repetido: se genera otro
        if ((error as { code?: number }).code !== 11000) throw error;
      }
    }
    throw new Error("CODE-GENERATION-FAILED");
  },

  list: async (groupId: string) => {
    const invitations = await invitationServices.listByGroup(groupId);
    return invitations.map((i) => ({
      _id: i._id,
      code: i.code,
      role: i.role,
      status: effectiveStatus(i),
      expiresAt: i.expiresAt,
      createdAt: i.createdAt,
    }));
  },

  // Lo que ve la persona invitada antes de decidir
  preview: async (code: string) => {
    const invitation = await invitationServices.findByCodeDetailed(normalizeCode(code));
    if (!invitation) throw new Error("INVITATION-NOT-FOUND");
    assertUsable(invitation);

    const group = invitation.group as unknown as { _id: Types.ObjectId; name: string } | null;
    const creator = invitation.createdBy as unknown as { name: string; lastname: string } | null;
    if (!group) throw new Error("INVITATION-NOT-FOUND");

    return {
      code: invitation.code,
      groupName: group.name,
      role: invitation.role,
      invitedBy: creator ? `${creator.name} ${creator.lastname}` : "",
      expiresAt: invitation.expiresAt,
    };
  },

  accept: async (code: string, userId: string) => {
    const normalized = normalizeCode(code);
    const invitation = await invitationServices.findByCode(normalized);
    if (!invitation) throw new Error("INVITATION-NOT-FOUND");
    assertUsable(invitation);

    const groupId = invitation.group.toString();

    // Se verifica antes de "gastar" el código
    const existing = await membershipServices.findOne(groupId, userId);
    if (existing?.status === MEMBERSHIP_STATUS.ACTIVE) {
      throw new Error("ALREADY-MEMBER");
    }

    const claimed = await invitationServices.claim(normalized, userId);
    if (!claimed) throw new Error("INVITATION-USED");

    try {
      if (existing) {
        // Había sido removido: vuelve con el rol de la invitación y sin ser admin
        await membershipServices.update(groupId, userId, {
          role: invitation.role,
          isAdmin: false,
          status: MEMBERSHIP_STATUS.ACTIVE,
        });
      } else {
        await membershipServices.create({
          group: invitation.group,
          user: new Types.ObjectId(userId),
          role: invitation.role,
          isAdmin: false,
          status: MEMBERSHIP_STATUS.ACTIVE,
        });
      }
    } catch (error) {
      await invitationServices.release(normalized);
      throw error;
    }

    const group = await groupServices.findById(groupId);
    return { groupId, groupName: group?.name ?? "", role: invitation.role };
  },

  reject: async (code: string, userId: string) => {
    const normalized = normalizeCode(code);
    const invitation = await invitationServices.findByCode(normalized);
    if (!invitation) throw new Error("INVITATION-NOT-FOUND");
    assertUsable(invitation);

    const rejected = await invitationServices.reject(normalized, userId);
    if (!rejected) throw new Error("INVITATION-USED");
  },
};

export { invitationUseCases };