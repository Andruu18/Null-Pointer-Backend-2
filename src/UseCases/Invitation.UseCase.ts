import { randomInt } from "crypto";
import { Types } from "mongoose";
import { GROUP_ACTION } from "../Models/GroupLog";
import { Invitation, INVITATION_STATUS } from "../Models/Invitation.Model";
import { MEMBERSHIP_STATUS } from "../Models/Membership.Model";
import { groupServices } from "../Services/Group.Service";
import { invitationServices } from "../Services/Invitation.Service";
import { membershipServices } from "../Services/Membership.Service";
import { userServices } from "../Services/User.Service";
import { Actor, groupLogUseCases } from "./GroupLog.UseCase";

const INVITATION_TTL_MS = 48 * 60 * 60 * 1000;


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

  create: async (groupId: string, actor: Actor) => {
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const invitation = await invitationServices.create({
          group: new Types.ObjectId(groupId),
          code: generateCode(),
          createdBy: new Types.ObjectId(actor.id),
          expiresAt: new Date(Date.now() + INVITATION_TTL_MS),
          status: INVITATION_STATUS.PENDING,
        });


        await groupLogUseCases.record(groupId, GROUP_ACTION.INVITATION_CREATED, actor);

        return {
          _id: invitation._id,
          code: invitation.code,
          expiresAt: invitation.expiresAt,
          status: invitation.status,
        };
      } catch (error) {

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
      status: effectiveStatus(i),
      expiresAt: i.expiresAt,
      createdAt: i.createdAt,
    }));
  },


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
      invitedBy: creator ? `${creator.name} ${creator.lastname}` : "",
      expiresAt: invitation.expiresAt,
    };
  },

  accept: async (code: string, userId: string) => {
    const normalized = normalizeCode(code);
    const invitation = await invitationServices.findByCode(normalized);
    if (!invitation) throw new Error("INVITATION-NOT-FOUND");
    assertUsable(invitation);


    const user = await userServices.findById(userId);
    if (!user) throw new Error("USER-NOT-FOUND");

    const groupId = invitation.group.toString();


    const existing = await membershipServices.findOne(groupId, userId);
    if (existing?.status === MEMBERSHIP_STATUS.ACTIVE) {
      throw new Error("ALREADY-MEMBER");
    }

    const claimed = await invitationServices.claim(normalized, userId);
    if (!claimed) throw new Error("INVITATION-USED");

    try {
      if (existing) {
    
        await membershipServices.update(groupId, userId, {
          role: user.role,
          isAdmin: false,
          status: MEMBERSHIP_STATUS.ACTIVE,
          updatedBy: new Types.ObjectId(userId),
        });
      } else {
        await membershipServices.create({
          group: invitation.group,
          user: new Types.ObjectId(userId),
          role: user.role,
          isAdmin: false,
          status: MEMBERSHIP_STATUS.ACTIVE,
        });
      }
    } catch (error) {
      await invitationServices.release(normalized);
      throw error;
    }

    await groupLogUseCases.record(groupId, GROUP_ACTION.INVITATION_ACCEPTED, {
      id: userId,
      role: user.role,
    });

    const group = await groupServices.findById(groupId);
    return { groupId, groupName: group?.name ?? "", role: user.role };
  },

  reject: async (code: string, userId: string) => {
    const normalized = normalizeCode(code);
    const invitation = await invitationServices.findByCode(normalized);
    if (!invitation) throw new Error("INVITATION-NOT-FOUND");
    assertUsable(invitation);

    const user = await userServices.findById(userId);
    if (!user) throw new Error("USER-NOT-FOUND");

    const rejected = await invitationServices.reject(normalized, userId);
    if (!rejected) throw new Error("INVITATION-USED");

    await groupLogUseCases.record(
      invitation.group.toString(),
      GROUP_ACTION.INVITATION_REJECTED,
      { id: userId, role: user.role },
    );
  },
};

export { invitationUseCases };