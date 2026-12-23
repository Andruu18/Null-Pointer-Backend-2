import { NextFunction, Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import { CONSENT_CATEGORY } from "../Models/Consent.Model";
import { USER_ROLE } from "../Models/User.Model";
import { consentServices } from "../Services/Consent.Service";
import { membershipServices } from "../Services/Membership.Service";

type AuthorizeOptions = {
  roles?: USER_ROLE[];
  admin?: boolean; 
  adminOnly?: boolean; 
  person?: boolean;
  self?: boolean; 
  permission?: CONSENT_CATEGORY | ((req: Request) => string); 
};

const deny = (res: Response, status: number, message: string) =>
  res.status(status).json({ message });

function authorize(options: AuthorizeOptions = {}) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) return deny(res, 401, "Usuario no autenticado");


      const groupId = req.params.groupId as string;
      if (!isValidObjectId(groupId)) return deny(res, 404, "Grupo no encontrado");


      const personId = req.params.personId as string;
      const isSelf = personId === userId;
      const [membership, person] = await Promise.all([
        membershipServices.findActive(groupId, userId),
        options.person && !isSelf && isValidObjectId(personId)
          ? membershipServices.findActive(groupId, personId)
          : null,
      ]);
      if (!membership) return deny(res, 403, "No pertenecés a este grupo");

      if (options.adminOnly && !membership.isAdmin) {
        return deny(res, 403, "Solo un administrador puede realizar esta acción");
      }


      if (options.roles || options.admin) {
        const byRole = options.roles?.includes(membership.role) ?? false;
        const byAdmin = options.admin === true && membership.isAdmin;
        if (!byRole && !byAdmin) return deny(res, 403, "Tu rol no permite esta acción");
      }


      if (options.person) {

        const target = isSelf ? membership : person;
        if (target?.role !== USER_ROLE.OLDER_ADULT) {
          return deny(res, 404, "Persona no encontrada en el grupo");
        }

        if (options.self && !isSelf) {
          return deny(res, 403, "Solo la propia persona puede realizar esta acción");
        }

        if (!isSelf && membership.role === USER_ROLE.OLDER_ADULT) {
          return deny(res, 403, "Solo podés acceder a tu propia información");
        }

        if (options.permission !== undefined) {
          const category =
            typeof options.permission === "function"
              ? options.permission(req)
              : options.permission;
          if (!Object.values(CONSENT_CATEGORY).includes(category as CONSENT_CATEGORY)) {
            return deny(res, 400, "Categoría inválida");
          }
          
          if (!isSelf) {
            const granted = await consentServices.isGranted(
              groupId,
              personId,
              userId,
              category as CONSENT_CATEGORY,
            );
            if (!granted) return deny(res, 403, "La persona no autorizó este acceso");
          }
        }
        req.personId = personId;
      }

      req.membership = { role: membership.role, isAdmin: membership.isAdmin };
      next();
    } catch (error) {
      console.log(error);
      return deny(res, 500, "No se pudo verificar el acceso");
    }
  };
}

const authorizeMember = authorize();
const authorizeAdmin = authorize({ adminOnly: true });


const authorizeAdminOrSelf = (req: Request, res: Response, next: NextFunction) =>
  req.params.userId === req.user?.id
    ? authorizeMember(req, res, next)
    : authorizeAdmin(req, res, next);

export { authorize, authorizeMember, authorizeAdmin, authorizeAdminOrSelf };