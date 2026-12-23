import { CONSENT_CATEGORY } from "../Models/Consent.Model";
import { consentServices } from "../Services/Consent.Service";
import { intakeServices } from "../Services/Intake.Service";
import { activityUseCases } from "./Activity.UseCases";

const trackingUseCases = {
  list: async (
    groupId: string,
    personId: string,
    userId: string,
    from: Date,
    to: Date,
  ) => {
    const canSee = async (category: CONSENT_CATEGORY) =>
      personId === userId ||
      (await consentServices.isGranted(groupId, personId, userId, category));

    const [medication, agenda] = await Promise.all([
      canSee(CONSENT_CATEGORY.MEDICATION),
      canSee(CONSENT_CATEGORY.AGENDA),
    ]);

    const [intakes, activities] = await Promise.all([
      medication ? intakeServices.listByRange(personId, from, to) : [],
      agenda ? activityUseCases.getRange(personId, from, to) : [],
    ]);

    return { intakes, activities };
  },
};

export { trackingUseCases };