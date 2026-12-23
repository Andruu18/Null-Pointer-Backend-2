import { Router } from "express";
import { consentControllers } from "../Controllers/Concent.Controller";
import { groupControllers } from "../Controllers/Group.Controller";
import { invitationControllers } from "../Controllers/Invitation.Controller";
import { memberControllers } from "../Controllers/Member.Controller";
import { verifyToken } from "../Middleware/jwt";
import {
  authorize,
  authorizeAdmin,
  authorizeMember,
} from "../Middleware/Authorize.Middleware";
import {
  validateConsentBody,
  validateGroupBody,
  validateHistoryQuery,
  validateMemberUpdateBody,
} from "../Middleware/Group.Middleware";
import { validator } from "../Middleware/validator.middleware";
import { USER_ROLE } from "../Models/User.Model";
import { contactControllers } from "../Controllers/Contact.Controller";

const groupRouter = Router();
const ALL_ROLES = Object.values(USER_ROLE);


groupRouter.get(
  "/:groupId/people/:personId/contacts",
  verifyToken,
  authorize({ roles: [USER_ROLE.OLDER_ADULT], person: true, self: true }),
  contactControllers.list,
);
groupRouter.post("/", verifyToken, validateGroupBody, validator, groupControllers.create);
groupRouter.get("/", verifyToken, groupControllers.listMine);
groupRouter.patch(
  "/:groupId",
  verifyToken,
  authorizeAdmin,
  validateGroupBody,
  validator,
  groupControllers.rename,
);

groupRouter.delete("/:groupId", verifyToken, authorizeMember, groupControllers.remove);


groupRouter.get(
  "/:groupId/history",
  verifyToken,
  authorizeAdmin,
  validateHistoryQuery,
  validator,
  groupControllers.history,
);


groupRouter.get("/:groupId/members", verifyToken, authorizeMember, memberControllers.list);
groupRouter.patch(
  "/:groupId/members/:userId",
  verifyToken,
  authorizeAdmin,
  validateMemberUpdateBody,
  validator,
  memberControllers.update,
);
groupRouter.delete(
  "/:groupId/members/:userId",
  verifyToken,
  authorizeAdmin,
  memberControllers.revoke,
);
groupRouter.get("/:groupId/people", verifyToken, authorizeMember, memberControllers.listPeople);


groupRouter.post(
  "/:groupId/invitations",
  verifyToken,
  authorizeAdmin,
  invitationControllers.create,
);
groupRouter.get(
  "/:groupId/invitations",
  verifyToken,
  authorizeAdmin,
  invitationControllers.list,
);


groupRouter.get(
  "/:groupId/people/:personId/access/:category",
  verifyToken,
  authorize({
    roles: ALL_ROLES,
    person: true,
    permission: (req) => req.params.category as string,
  }),
  consentControllers.check,
);
groupRouter.get(
  "/:groupId/people/:personId/consents",
  verifyToken,
  authorize({ roles: ALL_ROLES, person: true }),
  consentControllers.list,
);
groupRouter.put(
  "/:groupId/people/:personId/consents",
  verifyToken,
  authorize({ roles: [USER_ROLE.OLDER_ADULT], person: true, self: true }),
  validateConsentBody,
  validator,
  consentControllers.set,
);
groupRouter.get(
  "/:groupId/people/:personId/consents/history",
  verifyToken,
  authorize({ roles: [USER_ROLE.OLDER_ADULT], person: true, self: true }),
  consentControllers.history,
);

export { groupRouter };