import { isValidObjectId, Types } from "mongoose";
import { CONSENT_CATEGORY } from "../Models/Consent.Model";
import { consentLogServices } from "../Services/ConsentLog.Service";
import { consentServices } from "../Services/Consent.Service";
import { membershipServices } from "../Services/Membership.Service";
import { GROUP_ACTION } from "../Models/GroupLog";
import { Actor, groupLogUseCases } from "./GroupLog.UseCase";

type PersonRef = { _id: Types.ObjectId; name: string; lastname: string };

const fullName = (person: PersonRef | null) =>
  person ? `${person.name} ${person.lastname}` : "Integrante eliminado";

const consentUseCases = {
  list: async (groupId: string, personId: string, actorId: string) => {
    const rows = await consentServices.listByPerson(
      groupId,
      personId,
      actorId === personId ? undefined : actorId,
    );

    return rows.flatMap((row) => {
      const member = row.member as unknown as PersonRef | null;
      if (!member) return [];
      return [
        {
          memberId: member._id,
          memberName: fullName(member),
          category: row.category,
          granted: row.granted,
          updatedAt: row.updatedAt,
        },
      ];
    });
  },

  set: async (
    groupId: string,
    personId: string,
    memberId: string,
    category: CONSENT_CATEGORY,
    granted: boolean,
    actor: Actor,
  ) => {
    if (!isValidObjectId(memberId) || memberId === personId) {
      throw new Error("INVALID-MEMBER");
    }
    const member = await membershipServices.findActive(groupId, memberId);
    if (!member) throw new Error("MEMBER-NOT-FOUND");

    const previous = await consentServices.setGranted(
      groupId,
      personId,
      memberId,
      category,
      granted,
    );

    if (previous !== granted) {
      await consentLogServices.create({
        group: new Types.ObjectId(groupId),
        person: new Types.ObjectId(personId),
        member: new Types.ObjectId(memberId),
        category,
        granted,
        performedBy: new Types.ObjectId(actor.id),
        reason: "MANUAL",
      });
      await groupLogUseCases.record(
        groupId,
        granted ? GROUP_ACTION.CONSENT_GRANTED : GROUP_ACTION.CONSENT_REVOKED,
        actor,
        { target: memberId, detail: category },
      );
    }

    return { memberId, category, granted };
  },

  history: async (groupId: string, personId: string) => {
    const logs = await consentLogServices.listByPerson(groupId, personId);

    return logs.map((log) => ({
      memberName: fullName(log.member as unknown as PersonRef | null),
      category: log.category,
      granted: log.granted,
      performedBy: fullName(log.performedBy as unknown as PersonRef | null),
      reason: log.reason,
      date: log.createdAt,
    }));
  },

  revokeAllInvolving: async (
    groupId: string,
    userId: string,
    actorId: string,
  ) => {
    const granted = await consentServices.listGrantedInvolving(groupId, userId);
    if (granted.length === 0) return;

    await consentServices.revokeMany(granted.map((c) => c._id));
    await consentLogServices.createMany(
      granted.map((c) => ({
        group: c.group,
        person: c.person,
        member: c.member,
        category: c.category,
        granted: false,
        performedBy: new Types.ObjectId(actorId),
        reason: "MEMBERSHIP-REVOKED",
      })),
    );
  },
};

export { consentUseCases };
