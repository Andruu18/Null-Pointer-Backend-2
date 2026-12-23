import { Types } from "mongoose";
import { CONSENT_CATEGORY } from "../Models/Consent.Model";
import { USER_ROLE } from "../Models/User.Model";
import { consentServices } from "../Services/Consent.Service";
import { membershipServices } from "../Services/Membership.Service";
import { pushServices } from "../Services/Push.Service";
import { PushPayload, pushUseCases } from "./Push.useCases";

type PopulatedUser = { _id: Types.ObjectId; name: string; lastname: string };

const contactUseCases = {

  list: async (groupId: string, personId: string) => {
    const [memberships, granted] = await Promise.all([
      membershipServices.listActiveByGroup(groupId),
      consentServices.listGrantedMembers(groupId, personId, CONSENT_CATEGORY.ALERTS),
    ]);

    const members = memberships.flatMap((m) => {
      const user = m.user as unknown as PopulatedUser | null;
      if (!user || m.role === USER_ROLE.OLDER_ADULT) return [];
      return [{ user, role: m.role }];
    });
    const withDevice = await pushServices.listUsersWithDevice(
      members.map(({ user }) => String(user._id)),
    );

    return members.map(({ user, role }) => ({
      userId: String(user._id),
      name: user.name,
      lastname: user.lastname,
      role,
      chosen: granted.includes(String(user._id)),
      hasDevice: withDevice.includes(String(user._id)),
    }));
  },


  notify: async (groupId: string, personId: string, payload: PushPayload) => {
    const contacts = (await contactUseCases.list(groupId, personId)).filter((c) => c.chosen);
    const results = await Promise.allSettled(
      contacts.map((c) => pushUseCases.notifyUser(c.userId, payload)),
    );

    return contacts.map((contact, i) => {
      const result = results[i];
      return {
        userId: contact.userId,
        sent: result.status === "fulfilled" && result.value.sent > 0,
      };
    });
  },
};

export { contactUseCases };