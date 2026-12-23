import { Types } from "mongoose";
import { GROUP_ACTION } from "../Models/GroupLog";
import { USER_ROLE } from "../Models/User.Model";
import { groupLogServices } from "../Services/GroupLog.Service";


type Actor = { id: string; role: USER_ROLE };

type PersonRef = { _id: Types.ObjectId; name: string; lastname: string };

const PAGE_SIZE = 30;

const person = (ref: PersonRef | null) =>
  ref ? { userId: ref._id, name: `${ref.name} ${ref.lastname}` } : null;

const groupLogUseCases = {

  record: async (
    groupId: string,
    action: GROUP_ACTION,
    actor: Actor,
    extra: { target?: string; detail?: string } = {},
  ) => {
    try {
      await groupLogServices.create({
        group: new Types.ObjectId(groupId),
        action,
        performedBy: new Types.ObjectId(actor.id),
        performedByRole: actor.role,
        ...(extra.target ? { target: new Types.ObjectId(extra.target) } : {}),
        ...(extra.detail ? { detail: extra.detail } : {}),
      });
    } catch (error) {
      console.log("No se pudo registrar la acción en el historial", error);
    }
  },

  list: async (groupId: string, before?: string) => {

    const logs = await groupLogServices.listByGroup(
      groupId,
      PAGE_SIZE + 1,
      before ? new Date(before) : undefined,
    );

    const page = logs.slice(0, PAGE_SIZE);
    const last = page[page.length - 1];

    return {
      items: page.map((log) => ({
        _id: log._id,
        action: log.action,
        performedBy: person(log.performedBy as unknown as PersonRef | null),
        performedByRole: log.performedByRole,
        target: person(log.target as unknown as PersonRef | null),
        detail: log.detail ?? null,
        date: log.createdAt,
      })),

      nextBefore: logs.length > PAGE_SIZE && last ? last.createdAt : null,
    };
  },
};

export type { Actor };
export { groupLogUseCases };