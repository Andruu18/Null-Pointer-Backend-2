import { isValidObjectId, Types } from "mongoose";
import { ALERT_ORIGIN, ALERT_PRIORITY, ALERT_STATUS, ALERT_TYPE } from "../Models/Alert.Model";
import { CONSENT_CATEGORY } from "../Models/Consent.Model";
import { USER_ROLE } from "../Models/User.Model";
import { alertServices } from "../Services/Alert.Service";
import { consentServices } from "../Services/Consent.Service";
import { membershipServices } from "../Services/Membership.Service";
import { userServices } from "../Services/User.Service";
import { contactUseCases } from "./Contact.UseCase";
import { pushUseCases } from "./Push.useCases";

const LIMIT = 20;
const REPEAT_WINDOW = 30 * 1000;

type Location = { lat: number; lng: number };


const canAttend = (group: string, person: string, userId: string) =>
  consentServices.isGranted(group, person, userId, CONSENT_CATEGORY.ALERTS);

const findForContact = async (alertId: string, userId: string) => {
  const alert = isValidObjectId(alertId) ? await alertServices.findById(alertId) : null;
  const isRecipient = alert?.recipients.some((id) => String(id) === userId);
  if (!alert || !isRecipient) throw new Error("ALERT-NOT-FOUND");
  if (!(await canAttend(String(alert.group), String(alert.person), userId))) {
    throw new Error("ALERT-NOT-FOUND");
  }
  return alert;
};


const tellPerson = async (personId: string, title: string, body: string) => {
  try {
    await pushUseCases.notifyUser(personId, { title, body, url: "/alertas" });
  } catch (error) {
    console.log("No se pudo avisar a la persona", error);
  }
};

const alertUseCases = {
  createSos: async (personId: string, groupId: string, location?: Location) => {
    const membership = await membershipServices.findActive(groupId, personId);
    if (membership?.role !== USER_ROLE.OLDER_ADULT) throw new Error("GROUP-NOT-ALLOWED");

    const contacts = (await contactUseCases.list(groupId, personId)).filter((c) => c.chosen);
    const names = contacts.map((c) => `${c.name} ${c.lastname}`);

    const repeated = await alertServices.findRecent(
      personId,
      groupId,
      new Date(Date.now() - REPEAT_WINDOW),
    );
    if (repeated?.recipients.length) return { alertId: String(repeated._id), contacts: names };


    const alert = await alertServices.create({
      group: new Types.ObjectId(groupId),
      person: new Types.ObjectId(personId),
      type: ALERT_TYPE.SOS,
      priority: ALERT_PRIORITY.HIGH,
      recipients: contacts.map((c) => new Types.ObjectId(c.userId)),
      origin: ALERT_ORIGIN.SOS_BUTTON,
      ...(location ? { location } : {}),
    });


    const person = await userServices.findById(personId).catch(() => null);
    const results = await Promise.allSettled(
      contacts.map((c) =>
        pushUseCases.notifyUser(c.userId, {
          title: `${person?.name ?? "Tu familiar"} necesita ayuda`,
          body: "Tocá para ver el pedido y avisar que estás yendo.",
          url: "/alertas",
        }),
      ),
    );
    results.forEach((result) => {
      if (result.status === "rejected") console.log("No se pudo enviar el SOS", result.reason);
    });

    return { alertId: String(alert._id), contacts: names };
  },

  list: async (userId: string) => {
    const alerts = await alertServices.listForUser(userId, LIMIT);
    const visible = await Promise.all(
      alerts.map(async (alert) => {
        const personId = String(alert.person?._id);
        if (personId === userId) return true;
        return await canAttend(String(alert.group), personId, userId);
      }),
    );
    return alerts.filter((_, i) => visible[i]);
  },


  acknowledge: async (alertId: string, userId: string) => {
    const alert = await findForContact(alertId, userId);
    const updated = await alertServices.changeStatus(alertId, ALERT_STATUS.OPEN, {
      status: ALERT_STATUS.ACKNOWLEDGED,
      acknowledgedBy: new Types.ObjectId(userId),
      acknowledgedAt: new Date(),
    });
    if (!updated) throw new Error("INVALID-TRANSITION");

    const user = await userServices.findById(userId);
    await tellPerson(
      String(alert.person),
      `${user?.name ?? "Tu contacto"} está yendo`,
      "Ya vio tu pedido de ayuda.",
    );
  },


  resolve: async (alertId: string, userId: string) => {
    const alert = await findForContact(alertId, userId);
    const updated = await alertServices.changeStatus(alertId, ALERT_STATUS.ACKNOWLEDGED, {
      status: ALERT_STATUS.RESOLVED,
      resolvedBy: new Types.ObjectId(userId),
      resolvedAt: new Date(),
    });
    if (!updated) throw new Error("INVALID-TRANSITION");

    await tellPerson(
      String(alert.person),
      "Tu pedido de ayuda se cerró",
      "Si todavía necesitás ayuda, volvé a tocar el botón.",
    );
  },
};

export { alertUseCases };