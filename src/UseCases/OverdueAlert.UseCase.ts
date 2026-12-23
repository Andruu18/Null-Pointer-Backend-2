import { CONSENT_CATEGORY, ConsentModel } from "../Models/Consent.Model";
import { intakeServices } from "../Services/Intake.Service";
import { pushUseCases } from "./Push.useCases";

const DAY = 24 * 60 * 60 * 1000;

const sendOverdueAlerts = async () => {
  pushUseCases.getPublicKey();

  const intakes = await intakeServices.listPendingAlerts(new Date(Date.now() - DAY));

  for (const intake of intakes) {
    const members = await ConsentModel.distinct("member", {
      person: intake.person,
      category: CONSENT_CATEGORY.ALERTS,
      granted: true,
    });
    if (members.length === 0) continue;
    if (!(await intakeServices.claimAlert(intake._id))) continue;

    await Promise.allSettled(
      members.map((member) =>
        pushUseCases.notifyUser(member.toString(), {
          title: "Falta una confirmación",
          body: "Hay un recordatorio sin confirmar. Esto no significa que no se haya cumplido.",
          url: "/",
        }),
      ),
    );
  }
};

export { sendOverdueAlerts };